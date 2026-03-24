const Course = require("../models/Course");
const LessonProgress = require("../models/LessonProgress");

const createCourse = async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getCourses = async (_req, res) => {
  try {
    const courses = await Course.find()
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.json(course);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/courses/:id/lessons/:lessonId/status
const updateLessonStatus = async (req, res) => {
  try {
    const { id: courseId, lessonId } = req.params;
    const { status } = req.body;

    const validStatuses = ["not-started", "in-progress", "completed"];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status. Expected one of: not-started, in-progress, completed",
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // lessonId is the subdocument _id since lessonSchema uses { _id: true }.
    const lesson = course.lessons.id(lessonId);
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    lesson.status = status;
    await course.save();

    res.json({ message: "Update lesson status success", course });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// GET /api/courses/:id/lessons/:lessonId/progress
// NOTE: Vì LessonProgress schema hiện chỉ có { status },
// nên mình dùng `lessonId` làm `_id` của document LessonProgress.
const getLessonProgress = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const progress = await LessonProgress.findById(lessonId);
    if (!progress) {
      return res.status(404).json({ message: "Lesson progress not found" });
    }
    res.json({ progress });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/courses/:id/lessons/:lessonId/progress
const updateLessonProgress = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { status } = req.body;

    const validStatuses = ["not-started", "in-progress", "completed"];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status. Expected one of: not-started, in-progress, completed",
      });
    }

    // Nếu không tồn tại thì tạo mới.
    const progress = await LessonProgress.findByIdAndUpdate(
      lessonId,
      { status },
      { new: true, upsert: true },
    );

    res.json({ message: "Update lesson progress success", progress });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/courses/:id/lessons/:lessonId/progress
const deleteLessonProgress = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const result = await LessonProgress.deleteOne({ _id: lessonId });

    res.json({
      message: "Delete lesson progress success",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/courses
// Xóa toàn bộ courses (không cần truyền id)
const deleteAllCourses = async (req, res) => {
  try {
    const result = await Course.deleteMany({});

    res.json({
      message: "Delete all courses success",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createCourse,
  getCourses,
  getCourseById,
  updateLessonStatus,
  deleteAllCourses,
  getLessonProgress,
  updateLessonProgress,
  deleteLessonProgress,
};
