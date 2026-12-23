const mongoose = require("mongoose");
const { Posts } = require("../Models/campusModel");
const { Users } = require("../Models/userModel");
const { httpError } = require("../middleware/errors");
const { checkId } = require("../Utils/validate");
const { usePhoto, removePhoto } = require("../Utils/photos");
const { notifyUsers, notifyAll } = require("../Utils/notify");
const { send } = require("../config/realtime");

const PAGE = 20;
const PERSON = "name photoURL gender";
const has = (ids, id) => !!ids?.some((item) => String(item) === id);

const withPeople = (query) =>
  query.populate("author", PERSON).populate("comments.user", PERSON).lean();

const REACTIONS = ["like", "love", "care", "angry"];
const REACTED = {
  like: "liked your",
  love: "loved your",
  care: "reacted 🥰 to your",
  angry: "reacted 😡 to your",
};

// Who reacted with what. A post keeps everyone who reacted in `likes` (old
// app versions count these) and the kinds in `reactions`; a like without a
// kind is a "like". A comment has only `reactions`.
const reactionsOf = (people, reactions) => {
  const kindOf = new Map((reactions || []).map((r) => [String(r.user), r.kind]));
  return (people || []).map((id) => ({ user: id, kind: kindOf.get(String(id)) || "like" }));
};

// { counts: { like: 3, love: 1 }, mine: "love" or null }
const countReactions = (list, me) => {
  const counts = {};
  let mine = null;
  list.forEach(({ user, kind }) => {
    counts[kind] = (counts[kind] || 0) + 1;
    if (String(user) === me.id) mine = kind;
  });
  return { counts, mine };
};
const ofComment = (comment) =>
  (comment.reactions || []).map(({ user, kind }) => ({ user, kind }));

// Numbers instead of names: nobody sees who voted for what.
const toPost = (post, me) => {
  const { counts, mine } = countReactions(reactionsOf(post.likes, post.reactions), me);
  return {
    ...post,
    likes: post.likes?.length || 0,
    isLiked: has(post.likes, me.id),
    reactions: counts,
    myReaction: mine,
    comments: post.comments?.map((comment) => {
      const onComment = countReactions(ofComment(comment), me);
      return { ...comment, reactions: onComment.counts, myReaction: onComment.mine };
    }),
    options: post.options?.map((option) => ({
      text: option.text,
      votes: option.votes?.length || 0,
      isMine: has(option.votes, me.id),
    })),
  };
};

// The newest person who reacted, other than me: "Nusrat Jahan and 4 others".
const lastOther = (post, me) =>
  [...(post.likes || [])].reverse().find((id) => String(id) !== me.id);
const toPosts = async (posts, me) => {
  const ids = posts.map((post) => lastOther(post, me)).filter(Boolean);
  const people = ids.length
    ? await Users.find({ _id: { $in: ids } }).select("name").lean()
    : [];
  const nameOf = new Map(people.map((person) => [String(person._id), person.name]));
  return posts.map((post) => ({
    ...toPost(post, me),
    reactedBy: nameOf.get(String(lastOther(post, me))) || null,
  }));
};

const reply = async (req, res, message, status = 200) => {
  const post = await withPeople(Posts.findById(req.params.id));
  if (!post) throw httpError(404, "This post was not found");
  const [data] = await toPosts([post], req.user);
  res.status(status).json({ status: true, message, data });
};

module.exports.getPosts = async (req, res) => {
  const { before } = req.query;
  const posts = await withPeople(
    Posts.find(before ? { _id: { $lt: checkId(before) } } : {})
      .sort({ _id: -1 })
      .limit(PAGE)
  );
  res.status(200).json({ status: true, data: await toPosts(posts, req.user) });
};

module.exports.addPost = async (req, res) => {
  const { kind, text, options, photoURL } = req.body || {};
  const post = new Posts({ author: req.user.id, text, kind: kind || "post" });
  if (post.kind === "poll") {
    const names = (Array.isArray(options) ? options : [])
      .map((name) => String(name ?? "").trim())
      .filter(Boolean);
    const isRepeated = new Set(names.map((n) => n.toLowerCase())).size < names.length;
    if (names.length < 2 || names.length > 6) {
      throw httpError(400, "A poll needs 2 to 6 options");
    }
    if (isRepeated) throw httpError(400, "Two options are the same");
    post.options = names.map((name) => ({ text: name, votes: [] }));
  }
  await post.validate();
  post.photoURL = await usePhoto(photoURL, req.user, null, "posts");
  await post.save();
  send(null, "post", { author: req.user.id });
  await notifyAll(
    null,
    post.kind === "poll"
      ? `${req.user.name} asked: ${post.text || "a new poll"}`
      : `${req.user.name} posted: ${post.text || "a photo"}`,
    "/buI/newsfeed",
    req.user.id
  );
  req.params.id = post._id;
  await reply(req, res, kind === "poll" ? "Poll created" : "Post added", 201);
};

module.exports.removePost = async (req, res) => {
  const filter = { _id: checkId(req.params.id) };
  if (req.user.role === "student") filter.author = req.user.id;
  const post = await Posts.findOneAndDelete(filter).lean();
  if (!post) throw httpError(404, "This post was not found");
  await removePhoto(post.photoURL);
  res.status(200).json({ status: true, message: "Deleted", data: { _id: post._id } });
};

module.exports.likePost = async (req, res) => {
  const me = req.user.id;
  const _id = checkId(req.params.id);
  const kind = REACTIONS.includes(req.body?.reaction) ? req.body.reaction : "like";
  const quiet = { timestamps: false };
  if (req.body?.isLiked === false) {
    await Posts.updateOne({ _id }, { $pull: { likes: me, reactions: { user: me } } }, quiet);
  } else {
    // Only a new reaction tells the author, not a change or a second tap.
    const post = await Posts.findOneAndUpdate(
      { _id, likes: { $ne: me } },
      { $addToSet: { likes: me }, $pull: { reactions: { user: me } } },
      quiet
    )
      .select("author")
      .lean();
    const changed = await Posts.updateOne(
      { _id, "reactions.user": me },
      { $set: { "reactions.$.kind": kind } },
      quiet
    );
    if (!changed.matchedCount) {
      await Posts.updateOne(
        { _id, likes: me, "reactions.user": { $ne: me } },
        { $push: { reactions: { user: me, kind } } },
        quiet
      );
    }
    if (post && String(post.author) !== me) {
      await notifyUsers([post.author], `${req.user.name} ${REACTED[kind]} post`, "/buI/newsfeed");
    }
  }
  await reply(req, res);
};

module.exports.votePost = async (req, res) => {
  const me = req.user.id;
  const post = await Posts.findById(checkId(req.params.id)).lean();
  if (post?.kind !== "poll") throw httpError(404, "This poll was not found");
  const index = Number(req.body?.option);
  if (!Number.isInteger(index) || !post.options[index]) {
    throw httpError(400, "Please select an option");
  }
  // The filter makes sure that a student has only one vote.
  await Posts.updateOne({ _id: post._id }, { $pull: { "options.$[].votes": me } });
  await Posts.updateOne(
    { _id: post._id, "options.votes": { $ne: me } },
    { $push: { [`options.${index}.votes`]: me } }
  );
  await reply(req, res);
};

// The writer changes the text of a post (a poll keeps its options).
module.exports.editPost = async (req, res) => {
  const text = String(req.body?.text ?? "").trim();
  if (!text) throw httpError(400, "Please write something");
  if (text.length > 2000) throw httpError(400, "Text is too long");
  const result = await Posts.updateOne(
    { _id: objectId(req.params.id), author: objectId(req.user.id) },
    { $set: { text, editedAt: new Date() } },
    { timestamps: false }
  );
  if (!result.matchedCount) throw httpError(404, "You can edit only your own post");
  await reply(req, res, "Post updated");
};

// A reaction to a comment. { reaction: "love" } sets it, { reaction: null }
// takes it back. Only a new reaction tells the writer.
module.exports.reactComment = async (req, res) => {
  const me = objectId(req.user.id);
  const _id = objectId(req.params.id);
  const commentId = objectId(req.params.commentId);
  const found = await Posts.findOne({ _id, "comments._id": commentId }, { "comments.$": 1 }).lean();
  const comment = found?.comments?.[0];
  if (!comment) throw httpError(404, "That comment was deleted");
  const before = comment.reactions?.some((r) => String(r.user) === req.user.id);
  const kind =
    req.body?.reaction === null
      ? null
      : REACTIONS.includes(req.body?.reaction)
        ? req.body.reaction
        : "like";
  const where = { arrayFilters: [{ "c._id": commentId }], timestamps: false };
  await Posts.updateOne({ _id }, { $pull: { "comments.$[c].reactions": { user: me } } }, where);
  if (kind) {
    await Posts.updateOne({ _id }, { $push: { "comments.$[c].reactions": { user: me, kind } } }, where);
  }
  if (kind && !before && String(comment.user) !== req.user.id) {
    await notifyUsers([comment.user], `${req.user.name} ${REACTED[kind]} comment`, "/buI/newsfeed");
  }
  await reply(req, res);
};

// Who reacted to a post, or to one of its comments (?comment=id), newest first.
module.exports.getReactions = async (req, res) => {
  const post = await Posts.findById(objectId(req.params.id))
    .select("likes reactions comments._id comments.reactions")
    .lean();
  if (!post) throw httpError(404, "This post was not found");
  let list;
  if (req.query.comment) {
    const id = checkId(req.query.comment);
    const comment = post.comments?.find((c) => String(c._id) === id);
    if (!comment) throw httpError(404, "That comment was deleted");
    list = ofComment(comment);
  } else {
    list = reactionsOf(post.likes, post.reactions);
  }
  list = list.slice(-300).reverse();
  const people = await Users.find({ _id: { $in: list.map((r) => r.user) } })
    .select(PERSON)
    .lean();
  const byId = new Map(people.map((person) => [String(person._id), person]));
  res.status(200).json({
    status: true,
    data: list.map(({ user, kind }) => ({ kind, user: byId.get(String(user)) || null })),
  });
};

const commentText = (body) => {
  const text = String(body?.text ?? "").trim();
  if (!text) throw httpError(400, "Please write a comment");
  if (text.length > 500) throw httpError(400, "Comment is too long");
  return text;
};
const objectId = (id) => new mongoose.Types.ObjectId(checkId(id));

// Only the one who wrote a comment can change it.
module.exports.editComment = async (req, res) => {
  const text = commentText(req.body);
  const result = await Posts.updateOne(
    {
      _id: objectId(req.params.id),
      comments: {
        $elemMatch: { _id: objectId(req.params.commentId), user: objectId(req.user.id) },
      },
    },
    { $set: { "comments.$.text": text, "comments.$.editedAt": new Date() } },
    { timestamps: false }
  );
  if (!result.matchedCount) throw httpError(404, "You can edit only your own comment");
  await reply(req, res, "Comment updated");
};

// The writer (or an admin) deletes a comment; its replies go with it.
module.exports.removeComment = async (req, res) => {
  const commentId = objectId(req.params.commentId);
  const mine =
    req.user.role === "student"
      ? { _id: commentId, user: objectId(req.user.id) }
      : { _id: commentId };
  const result = await Posts.updateOne(
    { _id: objectId(req.params.id), comments: { $elemMatch: mine } },
    { $pull: { comments: { $or: [{ _id: commentId }, { replyTo: commentId }] } } },
    { timestamps: false }
  );
  if (!result.matchedCount) throw httpError(404, "You can delete only your own comment");
  await reply(req, res, "Comment deleted");
};

module.exports.commentPost = async (req, res) => {
  const text = commentText(req.body);
  const _id = checkId(req.params.id);
  const me = req.user.id;

  // A reply goes under the first comment of its thread.
  let replyTo = null;
  let repliedTo = null; // the student who wrote that comment
  if (req.body?.replyTo) {
    const found = await Posts.findOne(
      { _id, "comments._id": checkId(req.body.replyTo) },
      { "comments.$": 1 }
    ).lean();
    const parent = found?.comments?.[0];
    if (!parent) throw httpError(404, "That comment was deleted");
    replyTo = parent.replyTo || parent._id;
    repliedTo = String(parent.user);
  }

  const post = await Posts.findOneAndUpdate(
    // up to 300 comments for one post
    { _id, "comments.299": { $exists: false } },
    {
      $push: {
        comments: { user: me, text, createdAt: new Date(), replyTo },
      },
    }
  )
    .select("author")
    .lean();
  if (!post) throw httpError(404, "This post can't get more comments");
  const author = String(post.author);
  if (repliedTo && repliedTo !== me) {
    await notifyUsers(
      [repliedTo],
      `${req.user.name} replied to your comment: ${text}`,
      "/buI/newsfeed"
    );
  }
  if (author !== me && author !== repliedTo) {
    await notifyUsers(
      [post.author],
      `${req.user.name} commented: ${text}`,
      "/buI/newsfeed"
    );
  }
  await reply(req, res, undefined, 201);
};
