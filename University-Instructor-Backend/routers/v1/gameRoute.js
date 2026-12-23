const express = require("express");
const game = require("../../Controllers/gameController");
const { requireRole, requireStudent } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

// Games in the student app: online matches, invites and the leaderboard.
// The admin can see how they are used.
const router = express.Router();

router.get("/admin/overview", requireRole("admin"), asyncHandler(game.getOverview));

router.use(requireStudent);
router.post("/ping", asyncHandler(game.ping));
router.get("/lobby", asyncHandler(game.getLobby));
router.get("/leaderboard", asyncHandler(game.getLeaderboard));
router.post("/solo", asyncHandler(game.saveSolo));
router.post("/quick", asyncHandler(game.quickMatch));
router.post("/invite", asyncHandler(game.invite));
router.get("/matches/:id", asyncHandler(game.getMatch));
router.post("/matches/:id/accept", asyncHandler(game.acceptInvite));
router.post("/matches/:id/decline", asyncHandler(game.declineInvite));
router.post("/matches/:id/move", asyncHandler(game.makeMove));
router.post("/matches/:id/leave", asyncHandler(game.leaveMatch));

module.exports = router;
