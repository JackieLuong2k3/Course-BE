const express = require("express");
const {
  createCourse,
  getCourses,
  getCourseById,
} = require("../controllers/courseController");
const { getUserEnrolledCourses } = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/", createCourse);
router.get("/", getCourses);
router.get("/enrolled", protect, getUserEnrolledCourses);
router.get("/:id", getCourseById);

module.exports = router;
