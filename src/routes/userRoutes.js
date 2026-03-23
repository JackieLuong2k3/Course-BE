const express = require("express");
const {
  createUser,
  getUsers,
  getUserById,
  enrollCourse,
  getUserEnrolledCourses,
} = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/", createUser);
router.get("/", getUsers);
router.post("/enroll/:courseId", protect, enrollCourse);
router.get("/enrolled", protect, getUserEnrolledCourses);
router.get("/:id", getUserById);

module.exports = router;
