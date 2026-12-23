// Games: online matches between students, invites, the leaderboard, solo
// scores, and an overview for the admin.
// Vercel can run several copies of the server, and the live connection only
// reaches phones on the same copy. So the phones also ask for the match every
// second while they play: the database is the truth, the live event only makes
// it faster.
const { GameProfiles, GameMatches, GAMES } = require("../Models/gameModel");
const { Users } = require("../Models/userModel");
const { httpError } = require("../middleware/errors");
const { checkId } = require("../Utils/validate");
const { send, rooms } = require("../config/realtime");
const RULES = require("../Utils/gameRules");

const PERSON = "name photoURL gender department batch studentId";
const SECOND = 1000;
const DAY = 24 * 60 * 60 * SECOND;
const ONLINE = 75 * SECOND; // seen in the app in the last 75 seconds
const GONE = 30 * SECOND; // a player who did not look for 30 seconds has left
const WAITING = 15 * SECOND; // a random match whose starter is still looking
const SAVE_SEEN = 5 * SECOND; // "seen" is saved at most every 5 seconds
const INVITE_TIME = 90 * SECOND;
const KEEP_DONE = 30 * DAY;
const POINTS = { win: 3, draw: 1, loss: 0 };
const SOLO_PER_DAY = 20; // solo rounds that give a point, each day
const SOLO_GAP = 8 * SECOND;
// What a solo score can be. Memory is the fewest moves.
const SOLO = {
  math: { min: 0, max: 150, isLowerBetter: false },
  words: { min: 0, max: 80, isLowerBetter: false },
  memory: { min: 8, max: 400, isLowerBetter: true },
  ttt: null, // a round against the phone: a point, no best score
};
const BOARDS = {
  overall: { path: "points", order: -1 },
  math: { path: "best.math", order: -1 },
  words: { path: "best.words", order: -1 },
  memory: { path: "best.memory", order: 1 },
  ttt: { path: "online.ttt.wins", order: -1 },
};

const same = (a, b) => String(a) === String(b);
const idOf = (person) => String(person?._id || person);
const later = (ms) => new Date(Date.now() + ms);
const ago = (ms) => new Date(Date.now() - ms);
const isRecent = (date, ms) => !!date && new Date(date).getTime() > Date.now() - ms;
const valueAt = (item, path) => path.split(".").reduce((part, key) => part?.[key], item);
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

const checkGame = (game) => {
  if (!GAMES.includes(game)) throw httpError(400, "Pick a game");
  return game;
};

const personOf = (user) =>
  user?.name
    ? {
        _id: user._id,
        name: user.name,
        photoURL: user.photoURL,
        gender: user.gender,
        department: user.department,
        batch: user.batch,
        studentId: user.studentId,
      }
    : null;

// One profile per student; two requests at once can both try to make it.
const saveProfile = async (userId, update) => {
  try {
    await GameProfiles.updateOne({ user: userId }, update, { upsert: true });
  } catch (error) {
    if (error.code !== 11000) throw error;
    await GameProfiles.updateOne({ user: userId }, update);
  }
};

const playerOf = (match, me) => match.players.findIndex((p) => same(idOf(p), me.id));

const toView = (match, me) => ({
  _id: match._id,
  game: match.game,
  status: match.status,
  me: playerOf(match, me),
  players: match.players.map((p) => personOf(p) || { _id: idOf(p), name: "Former student" }),
  turn: match.turn,
  scores: match.scores,
  winner: match.winner,
  endReason: match.endReason,
  version: match.version,
  state: ["playing", "done"].includes(match.status)
    ? RULES[match.game].view(match, playerOf(match, me))
    : null,
});

const inviteOf = (match) => ({
  _id: match._id,
  game: match.game,
  from: personOf(match.players[0]),
  createdAt: match.createdAt,
});

const loadMatch = async (id, me) => {
  const match = await GameMatches.findOne({ _id: checkId(id), players: me.id })
    .populate("players", PERSON)
    .lean();
  if (!match) throw httpError(404, "Match not found");
  return match;
};

// Tells both phones that the match changed (they ask for it then).
const tell = (match) =>
  send(
    match.players.map((p) => rooms.user(idOf(p))),
    "game",
    { _id: match._id, version: match.version }
  );

const startState = (game) => ({
  status: "playing",
  state: RULES[game].start(),
  turn: Math.random() < 0.5 ? 0 : 1,
  scores: [0, 0],
  moves: 0,
  expireAt: later(DAY),
});

// The random matches and invites this student started and still waits for.
const cancelMine = (me) =>
  GameMatches.updateMany(
    { "players.0": me.id, status: { $in: ["waiting", "invited"] } },
    { $set: { status: "cancelled", endReason: "cancelled" }, $inc: { version: 1 } }
  );

// Joins a random match whose starter is still looking.
const joinWaiting = (filter, me, game) =>
  GameMatches.findOneAndUpdate(
    {
      ...filter,
      game,
      status: "waiting",
      "players.0": { $ne: me.id },
      "seen.0": { $gt: ago(WAITING) },
    },
    {
      $set: { ...startState(game), "players.1": me.id, "seen.1": new Date() },
      $inc: { version: 1 },
    },
    { new: true, sort: { createdAt: 1 } }
  )
    .populate("players", PERSON)
    .lean();

const scoreMatch = (match, winner) =>
  Promise.all(
    match.players.map((p, i) => {
      const result = winner === null ? "draw" : winner === i ? "win" : "loss";
      const field = { win: "wins", draw: "draws", loss: "losses" }[result];
      return saveProfile(idOf(p), {
        $inc: {
          points: POINTS[result],
          played: 1,
          wins: result === "win" ? 1 : 0,
          [`online.${match.game}.${field}`]: 1,
        },
      });
    })
  );

// A player left: the other one wins. Without a single move, nobody gets points.
const endMatch = async (match, winner, reason) => {
  const hasMoves = match.moves > 0;
  const set = hasMoves
    ? { status: "done", winner, endReason: reason, expireAt: later(KEEP_DONE) }
    : { status: "cancelled", endReason: reason, expireAt: later(DAY) };
  const saved = await GameMatches.findOneAndUpdate(
    { _id: match._id, version: match.version, status: "playing" },
    { $set: set, $inc: { version: 1 } },
    { new: true }
  ).lean();
  if (!saved) return false;
  if (hasMoves) await scoreMatch(match, winner);
  tell(saved);
  return true;
};

const invitesFor = async (me) => {
  const list = await GameMatches.find({
    status: "invited",
    "players.1": me.id,
    createdAt: { $gt: ago(INVITE_TIME) },
  })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("players", PERSON)
    .lean();
  return list.filter((match) => match.players[0]?.name).map(inviteOf);
};

const topPlayers = async (limit) => {
  const list = await GameProfiles.find({ points: { $gt: 0 } })
    .sort({ points: -1, updatedAt: 1 })
    .limit(limit)
    .populate("user", PERSON)
    .lean();
  return list
    .filter((item) => item.user)
    .map((item) => ({ user: personOf(item.user), points: item.points, wins: item.wins || 0 }));
};

// ---- Students --------------------------------------------------------------

// The app says "I'm here" every 30 seconds, and hears about invites.
module.exports.ping = async (req, res) => {
  await saveProfile(req.user.id, { $set: { seenAt: new Date() } });
  res.status(200).json({ status: true, data: { invites: await invitesFor(req.user) } });
};

// The games page: who is online, invites, the top 3 and my points.
module.exports.getLobby = async (req, res) => {
  const me = req.user;
  await saveProfile(me.id, { $set: { seenAt: new Date() } });
  const [online, invites, top, mine, active] = await Promise.all([
    GameProfiles.find({ seenAt: { $gt: ago(ONLINE) }, user: { $ne: me.id } })
      .sort({ seenAt: -1 })
      .limit(40)
      .populate("user", PERSON)
      .lean(),
    invitesFor(me),
    topPlayers(3),
    GameProfiles.findOne({ user: me.id }).lean(),
    // A match still going on, when the student went back by mistake.
    GameMatches.findOne({ status: "playing", players: me.id, updatedAt: { $gt: ago(GONE) } })
      .select("game")
      .lean(),
  ]);
  const people = online.filter((item) => item.user?.name);
  const busy = await GameMatches.find({
    status: "playing",
    players: { $in: people.map((item) => item.user._id) },
    updatedAt: { $gt: ago(GONE) },
  })
    .select("players")
    .lean();
  const busyIds = new Set(busy.flatMap((match) => match.players.map(String)));
  const rank = mine?.points
    ? (await GameProfiles.countDocuments({ points: { $gt: mine.points } })) + 1
    : null;
  res.status(200).json({
    status: true,
    data: {
      online: people.map((item) => ({
        ...personOf(item.user),
        points: item.points || 0,
        isBusy: busyIds.has(String(item.user._id)),
      })),
      invites,
      top,
      me: { points: mine?.points || 0, rank },
      active,
    },
  });
};

// ?board=overall|math|words|memory|ttt: the top 50 and my place.
module.exports.getLeaderboard = async (req, res) => {
  const me = req.user;
  const board = BOARDS[req.query.board] ? req.query.board : "overall";
  const { path, order } = BOARDS[board];
  const [list, mine] = await Promise.all([
    GameProfiles.find({ [path]: { $gt: 0 } })
      .sort({ [path]: order, updatedAt: 1 })
      .limit(50)
      .populate("user", PERSON)
      .lean(),
    GameProfiles.findOne({ user: me.id }).lean(),
  ]);
  const myValue = valueAt(mine, path) || 0;
  const better = order === -1 ? { $gt: myValue } : { $gt: 0, $lt: myValue };
  const myRank = myValue > 0 ? (await GameProfiles.countDocuments({ [path]: better })) + 1 : null;
  res.status(200).json({
    status: true,
    data: {
      board,
      list: list
        .filter((item) => item.user?.name)
        .map((item, i) => ({
          rank: i + 1,
          user: personOf(item.user),
          value: valueAt(item, path),
          isMe: same(item.user._id, me.id),
        })),
      me: { rank: myRank, value: myValue },
    },
  });
};

// A finished solo round: a point (a few a day), and maybe a new best score.
module.exports.saveSolo = async (req, res) => {
  const me = req.user;
  const game = checkGame(req.body?.game);
  const rule = SOLO[game];
  const score = rule ? Number(req.body?.score) : null;
  if (rule && (!Number.isInteger(score) || score < rule.min || score > rule.max)) {
    throw httpError(400, "That score is not possible");
  }
  const mine = await GameProfiles.findOne({ user: me.id }).lean();
  const day = today();
  const doneToday = mine?.soloDay === day ? mine.soloToday || 0 : 0;
  const isCounted = doneToday < SOLO_PER_DAY && !isRecent(mine?.soloAt?.[game], SOLO_GAP);
  const update = {
    $set: { soloDay: day, soloToday: doneToday + (isCounted ? 1 : 0), [`soloAt.${game}`]: new Date() },
  };
  if (isCounted) update.$inc = { points: 1 };
  let isNewBest = false;
  if (rule && score > 0) {
    const old = mine?.best?.[game];
    isNewBest = old == null || (rule.isLowerBetter ? score < old : score > old);
    update[rule.isLowerBetter ? "$min" : "$max"] = { [`best.${game}`]: score };
  }
  await saveProfile(me.id, update);
  res.status(200).json({
    status: true,
    data: { isCounted, isNewBest, points: (mine?.points || 0) + (isCounted ? 1 : 0) },
  });
};

// Play with a random student: join one who is looking, or start looking.
module.exports.quickMatch = async (req, res) => {
  const me = req.user;
  const game = checkGame(req.body?.game);
  await cancelMine(me);
  const joined = await joinWaiting({}, me, game);
  if (joined) {
    tell(joined);
    return res.status(200).json({ status: true, data: toView(joined, me) });
  }
  const created = await GameMatches.create({
    game,
    status: "waiting",
    players: [me.id],
    seen: [new Date()],
    expireAt: later(DAY),
  });
  res.status(201).json({ status: true, data: toView(await loadMatch(created._id, me), me) });
};

// Ask one student to play.
module.exports.invite = async (req, res) => {
  const me = req.user;
  const game = checkGame(req.body?.game);
  const userId = checkId(req.body?.userId);
  if (same(userId, me.id)) throw httpError(400, "Pick another student");
  const user = await Users.exists({ _id: userId, studentId: { $exists: true } });
  if (!user) throw httpError(404, "Student not found");
  await cancelMine(me);
  const created = await GameMatches.create({
    game,
    status: "invited",
    players: [me.id, userId],
    seen: [new Date(), null],
    expireAt: later(DAY),
  });
  const match = await loadMatch(created._id, me);
  send(rooms.user(String(userId)), "gameInvite", inviteOf(match));
  res.status(201).json({ status: true, data: toView(match, me) });
};

// The phones ask for the match about every second while they play.
// ?version=N: when nothing changed, a short answer.
module.exports.getMatch = async (req, res) => {
  const me = req.user;
  let match = await loadMatch(req.params.id, me);
  const player = playerOf(match, me);
  const isOpen = ["waiting", "invited", "playing"].includes(match.status);

  if (isOpen && !isRecent(match.seen?.[player], SAVE_SEEN)) {
    await GameMatches.updateOne({ _id: match._id }, { $set: { [`seen.${player}`]: new Date() } });
  }
  // Two students who started looking at the same moment: the match with the
  // bigger id joins the other one (ids never tie, times can). It stops its own
  // match first, so nobody can join it in the meantime.
  if (match.status === "waiting") {
    const older = { _id: { $lt: match._id } };
    const hasOlder = await GameMatches.exists({
      ...older,
      game: match.game,
      status: "waiting",
      "players.0": { $ne: me.id },
      "seen.0": { $gt: ago(WAITING) },
    });
    const paused =
      hasOlder &&
      (await GameMatches.updateOne(
        { _id: match._id, status: "waiting" },
        { $set: { status: "cancelled", endReason: "joined another" }, $inc: { version: 1 } }
      ));
    if (paused?.modifiedCount) {
      const joined = await joinWaiting(older, me, match.game);
      if (joined) {
        tell(joined);
        return res.status(200).json({ status: true, data: toView(joined, me) });
      }
      await GameMatches.updateOne(
        { _id: match._id, status: "cancelled", endReason: "joined another" },
        { $set: { status: "waiting", endReason: null }, $inc: { version: 1 } }
      );
    }
    if (hasOlder) match = await loadMatch(match._id, me);
  }
  // The other player closed the app: the one who stayed wins.
  if (match.status === "playing" && !isRecent(match.seen?.[1 - player], GONE)) {
    if (await endMatch(match, player, "left")) match = await loadMatch(match._id, me);
  }
  // Nobody answered the invite, or its sender left.
  if (
    match.status === "invited" &&
    (!isRecent(match.createdAt, INVITE_TIME) || !isRecent(match.seen?.[0], GONE))
  ) {
    await GameMatches.updateOne(
      { _id: match._id, status: "invited" },
      { $set: { status: "cancelled", endReason: "no answer" }, $inc: { version: 1 } }
    );
    match = await loadMatch(match._id, me);
  }
  if (Number(req.query.version) === match.version) {
    return res.status(200).json({ status: true, data: { isSame: true, version: match.version } });
  }
  res.status(200).json({ status: true, data: toView(match, me) });
};

module.exports.acceptInvite = async (req, res) => {
  const me = req.user;
  const match = await GameMatches.findOne({
    _id: checkId(req.params.id),
    status: "invited",
    "players.1": me.id,
  }).lean();
  if (!match || !isRecent(match.createdAt, INVITE_TIME) || !isRecent(match.seen?.[0], GONE)) {
    throw httpError(410, "This invite has ended");
  }
  await cancelMine(me);
  const saved = await GameMatches.findOneAndUpdate(
    { _id: match._id, status: "invited", version: match.version },
    { $set: { ...startState(match.game), "seen.1": new Date() }, $inc: { version: 1 } },
    { new: true }
  )
    .populate("players", PERSON)
    .lean();
  if (!saved) throw httpError(410, "This invite has ended");
  tell(saved);
  res.status(200).json({ status: true, data: toView(saved, me) });
};

module.exports.declineInvite = async (req, res) => {
  const saved = await GameMatches.findOneAndUpdate(
    { _id: checkId(req.params.id), status: "invited", "players.1": req.user.id },
    { $set: { status: "cancelled", endReason: "declined" }, $inc: { version: 1 } },
    { new: true }
  ).lean();
  if (saved) tell(saved);
  res.status(200).json({ status: true });
};

// Stop looking, take back an invite, or leave a match (the other one wins).
module.exports.leaveMatch = async (req, res) => {
  const me = req.user;
  const match = await loadMatch(req.params.id, me);
  const player = playerOf(match, me);
  if (match.status === "playing") {
    await endMatch(match, 1 - player, "left");
  } else if (["waiting", "invited"].includes(match.status)) {
    const saved = await GameMatches.findOneAndUpdate(
      { _id: match._id, status: match.status },
      {
        $set: { status: "cancelled", endReason: player === 1 ? "declined" : "cancelled" },
        $inc: { version: 1 },
      },
      { new: true }
    ).lean();
    if (saved) tell(saved);
  }
  res.status(200).json({ status: true });
};

// A move. Two moves at the same moment: the first one counts, the other one
// is checked again against the new state.
module.exports.makeMove = async (req, res) => {
  const me = req.user;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const match = await loadMatch(req.params.id, me);
    if (match.status !== "playing") throw httpError(409, "This match has ended");
    const player = playerOf(match, me);
    const result = RULES[match.game].move(match, player, req.body || {});
    if (!result.state) {
      return res.status(200).json({ status: true, data: { isWrong: true, version: match.version } });
    }
    const set = { state: result.state, [`seen.${player}`]: new Date() };
    if (!result.wrong) set.moves = (match.moves || 0) + 1;
    if (result.turn !== undefined) set.turn = result.turn;
    if (result.scores) set.scores = result.scores;
    if (result.end) {
      Object.assign(set, {
        status: "done",
        winner: result.end.winner,
        endReason: "finished",
        expireAt: later(KEEP_DONE),
      });
    }
    const saved = await GameMatches.findOneAndUpdate(
      { _id: match._id, version: match.version, status: "playing" },
      { $set: set, $inc: { version: 1 } },
      { new: true }
    )
      .populate("players", PERSON)
      .lean();
    if (!saved) continue;
    if (result.end) await scoreMatch(saved, result.end.winner);
    tell(saved);
    return res
      .status(200)
      .json({ status: true, data: { ...toView(saved, me), isWrong: !!result.wrong } });
  }
  throw httpError(409, "Too late! Try again.");
};

// ---- The admin: how the games are used -------------------------------------

const matchSummary = (match) => ({
  _id: match._id,
  game: match.game,
  status: match.status,
  players: match.players.map((p) => personOf(p) || { name: "Former student" }),
  scores: match.scores,
  winner: match.winner,
  endReason: match.endReason,
  updatedAt: match.updatedAt,
});

module.exports.getOverview = async (req, res) => {
  const [players, online, playing, recent, top, lastDay, week, solo, bests] = await Promise.all([
    GameProfiles.countDocuments({ points: { $gt: 0 } }),
    GameProfiles.countDocuments({ seenAt: { $gt: ago(ONLINE) } }),
    GameMatches.find({ status: "playing", updatedAt: { $gt: ago(GONE) } })
      .sort({ updatedAt: -1 })
      .limit(10)
      .populate("players", PERSON)
      .lean(),
    GameMatches.find({ status: "done" })
      .sort({ updatedAt: -1 })
      .limit(20)
      .populate("players", PERSON)
      .lean(),
    topPlayers(10),
    GameMatches.countDocuments({ status: "done", updatedAt: { $gt: ago(DAY) } }),
    GameMatches.aggregate([
      { $match: { status: "done", updatedAt: { $gt: ago(7 * DAY) } } },
      { $group: { _id: "$game", count: { $sum: 1 } } },
    ]),
    GameProfiles.aggregate([
      { $match: { soloDay: today() } },
      { $group: { _id: null, count: { $sum: "$soloToday" } } },
    ]),
    Promise.all(
      ["math", "words", "memory"].map(async (game) => {
        const path = `best.${game}`;
        const item = await GameProfiles.findOne({ [path]: { $gt: 0 } })
          .sort({ [path]: game === "memory" ? 1 : -1 })
          .populate("user", PERSON)
          .lean();
        return { game, value: valueAt(item, path) || null, user: personOf(item?.user) };
      })
    ),
  ]);
  res.status(200).json({
    status: true,
    data: {
      totals: {
        players,
        online,
        playingNow: playing.length,
        matchesToday: lastDay,
        soloToday: solo[0]?.count || 0,
      },
      week: Object.fromEntries(GAMES.map((game) => [game, week.find((w) => w._id === game)?.count || 0])),
      playing: playing.map(matchSummary),
      recent: recent.map(matchSummary),
      top,
      bests,
    },
  });
};
