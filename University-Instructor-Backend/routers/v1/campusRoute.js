const express = require("express");
const campus = require("../../Controllers/campusController");
const post = require("../../Controllers/postController");
const {
  requireAuth,
  requireStudent,
  requireRole,
  requireAccess,
  requireStudentOr,
} = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
// Dashboard people need the function of the area (see Utils/permissions.js).
const studentOrAdmin = requireRole("student", "admin");
const canChange = (area) => requireAccess(area, "edit");
const add = (method, path, guard, handler) =>
  router[method](path, guard, asyncHandler(handler));

add("get", "/tuitions", requireStudent, campus.getTuitions);
add("post", "/tuitions", requireStudent, campus.addTuition);
add("delete", "/tuitions/:id", studentOrAdmin, campus.removeTuition);

add("get", "/blood/requests", requireStudent, campus.getBloodRequests);
add("post", "/blood/requests", requireStudent, campus.addBloodRequest);
add("delete", "/blood/requests/:id", requireStudentOr("blood"), campus.removeBloodRequest);
add("put", "/blood/requests/:id/close", requireStudentOr("blood"), campus.closeBloodRequest);
add("get", "/blood/overview", requireAccess("blood"), campus.getBloodOverview);
add("get", "/blood/donors", requireStudent, campus.getDonors);
add("delete", "/blood/donors/:id", canChange("blood"), campus.removeDonor);
add("get", "/blood/profile", requireStudent, campus.getMyDonor);
add("put", "/blood/profile", requireStudent, campus.saveMyDonor);

add("get", "/ads", requireStudent, campus.getAds);
add("post", "/ads", requireStudent, campus.addAd);
add("get", "/ads/:id", requireStudent, campus.getAd);
add("delete", "/ads/:id", studentOrAdmin, campus.removeAd);

add("get", "/gallery", requireAuth, campus.getGallery);
add("post", "/gallery", canChange("gallery"), campus.addGallery);
add("delete", "/gallery/:id", canChange("gallery"), campus.removeGallery);

add("get", "/notices", requireAuth, campus.getNotices);
add("post", "/notices", canChange("notices"), campus.addNotice);
add("put", "/notices/:id", canChange("notices"), campus.updateNotice);
add("delete", "/notices/:id", canChange("notices"), campus.removeNotice);

add("get", "/notifications", requireStudent, campus.getNotifications);

add("post", "/contact", requireStudent, campus.addContact);
add("get", "/feedback", requireStudent, campus.getMyFeedback);
add("post", "/feedback", requireStudent, campus.addFeedback);
add("get", "/inbox", requireAccess("inbox"), campus.getInbox);
add("put", "/inbox/seen", requireAccess("inbox"), campus.seeAllInbox);
add("put", "/inbox/:id/seen", requireAccess("inbox"), campus.seeInbox);
add("delete", "/inbox/:id", canChange("inbox"), campus.removeInbox);

add("get", "/posts", requireAuth, post.getPosts);
add("post", "/posts", requireStudent, post.addPost);
add("put", "/posts/:id", requireStudent, post.editPost);
add("delete", "/posts/:id", requireStudentOr("newsfeed"), post.removePost);
add("get", "/posts/:id/reactions", requireAuth, post.getReactions);
add("put", "/posts/:id/like", requireStudent, post.likePost);
add("put", "/posts/:id/vote", requireStudent, post.votePost);
add("post", "/posts/:id/comments", requireStudent, post.commentPost);
add("put", "/posts/:id/comments/:commentId", requireStudent, post.editComment);
add("delete", "/posts/:id/comments/:commentId", requireStudentOr("newsfeed"), post.removeComment);
add("put", "/posts/:id/comments/:commentId/react", requireStudent, post.reactComment);

module.exports = router;
