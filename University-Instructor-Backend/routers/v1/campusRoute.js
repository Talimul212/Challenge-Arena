const express = require("express");
const campus = require("../../Controllers/campusController");
const post = require("../../Controllers/postController");
const {
  requireAuth,
  requireStudent,
  requireRole,
} = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
const admin = requireRole("admin");
const manager = requireRole("admin", "staff");
const studentOrAdmin = requireRole("student", "admin");
const add = (method, path, guard, handler) =>
  router[method](path, guard, asyncHandler(handler));

add("get", "/tuitions", requireStudent, campus.getTuitions);
add("post", "/tuitions", requireStudent, campus.addTuition);
add("delete", "/tuitions/:id", studentOrAdmin, campus.removeTuition);

add("get", "/blood/requests", requireStudent, campus.getBloodRequests);
add("post", "/blood/requests", requireStudent, campus.addBloodRequest);
add("delete", "/blood/requests/:id", studentOrAdmin, campus.removeBloodRequest);
add("get", "/blood/donors", requireStudent, campus.getDonors);
add("get", "/blood/profile", requireStudent, campus.getMyDonor);
add("put", "/blood/profile", requireStudent, campus.saveMyDonor);

add("get", "/ads", requireStudent, campus.getAds);
add("post", "/ads", requireStudent, campus.addAd);
add("get", "/ads/:id", requireStudent, campus.getAd);
add("delete", "/ads/:id", studentOrAdmin, campus.removeAd);

add("get", "/gallery", requireAuth, campus.getGallery);
add("post", "/gallery", manager, campus.addGallery);
add("delete", "/gallery/:id", manager, campus.removeGallery);

add("get", "/notices", requireAuth, campus.getNotices);
add("post", "/notices", manager, campus.addNotice);
add("put", "/notices/:id", manager, campus.updateNotice);
add("delete", "/notices/:id", manager, campus.removeNotice);

add("get", "/notifications", requireStudent, campus.getNotifications);

add("post", "/contact", requireStudent, campus.addContact);
add("get", "/inbox", admin, campus.getInbox);
add("delete", "/inbox/:id", admin, campus.removeInbox);

add("get", "/posts", requireAuth, post.getPosts);
add("post", "/posts", requireStudent, post.addPost);
add("delete", "/posts/:id", studentOrAdmin, post.removePost);
add("put", "/posts/:id/like", requireStudent, post.likePost);
add("put", "/posts/:id/vote", requireStudent, post.votePost);
add("post", "/posts/:id/comments", requireStudent, post.commentPost);

module.exports = router;
