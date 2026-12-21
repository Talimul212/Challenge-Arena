const { Posts } = require("../Models/campusModel");
const { httpError } = require("../middleware/errors");
const { checkId } = require("../Utils/validate");
const { usePhoto, removePhoto } = require("../Utils/photos");
const { notifyUsers } = require("../Utils/notify");
const { send } = require("../config/realtime");

const PAGE = 20;
const PERSON = "name photoURL gender";
const has = (ids, id) => !!ids?.some((item) => String(item) === id);

const withPeople = (query) =>
  query.populate("author", PERSON).populate("comments.user", PERSON).lean();

// Numbers instead of names: nobody sees who voted for what.
const toPost = (post, me) => ({
  ...post,
  likes: post.likes?.length || 0,
  isLiked: has(post.likes, me.id),
  options: post.options?.map((option) => ({
    text: option.text,
    votes: option.votes?.length || 0,
    isMine: has(option.votes, me.id),
  })),
});

const reply = async (req, res, message, status = 200) => {
  const post = await withPeople(Posts.findById(req.params.id));
  if (!post) throw httpError(404, "This post was not found");
  res.status(status).json({ status: true, message, data: toPost(post, req.user) });
};

module.exports.getPosts = async (req, res) => {
  const { before } = req.query;
  const posts = await withPeople(
    Posts.find(before ? { _id: { $lt: checkId(before) } } : {})
      .sort({ _id: -1 })
      .limit(PAGE)
  );
  res
    .status(200)
    .json({ status: true, data: posts.map((post) => toPost(post, req.user)) });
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
  post.photoURL = await usePhoto(photoURL, req.user.id);
  await post.save();
  send(null, "post", { author: req.user.id });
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
  const change = req.body?.isLiked === false ? "$pull" : "$addToSet";
  await Posts.updateOne(
    { _id: checkId(req.params.id) },
    { [change]: { likes: req.user.id } },
    { timestamps: false }
  );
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

module.exports.commentPost = async (req, res) => {
  const text = String(req.body?.text ?? "").trim();
  if (!text) throw httpError(400, "Please write a comment");
  if (text.length > 500) throw httpError(400, "Comment is too long");
  const post = await Posts.findOneAndUpdate(
    // up to 300 comments for one post
    { _id: checkId(req.params.id), "comments.299": { $exists: false } },
    { $push: { comments: { user: req.user.id, text, createdAt: new Date() } } }
  )
    .select("author")
    .lean();
  if (!post) throw httpError(404, "This post can't get more comments");
  if (String(post.author) !== req.user.id) {
    await notifyUsers(
      [post.author],
      `${req.user.name} commented: ${text}`,
      "/buI/newsfeed"
    );
  }
  await reply(req, res, undefined, 201);
};
