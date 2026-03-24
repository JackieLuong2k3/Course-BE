const express = require("express");
const {
  createCourse,
  getCourses,
  getCourseById,
  updateLessonStatus,
  deleteAllCourses,
  getLessonProgress,
  updateLessonProgress,
  deleteLessonProgress,
} = require("../controllers/courseController");
const { getUserEnrolledCourses } = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/", createCourse);
router.get("/", getCourses);
router.get("/enrolled", protect, getUserEnrolledCourses);
router.get("/:id", getCourseById);
// update lesson status
router.put("/:id/lessons/:lessonId/status",protect, updateLessonStatus);
// delete many courses
router.delete("/", deleteAllCourses);
//get lessson progress
router.get("/:id/lessons/:lessonId/progress", protect, getLessonProgress);
//update lessson progress
router.put("/:id/lessons/:lessonId/progress", protect, updateLessonProgress);
//delete lessson progress
router.delete("/:id/lessons/:lessonId/progress", protect, deleteLessonProgress);

module.exports = router;
