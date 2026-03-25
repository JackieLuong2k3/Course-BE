const Course = require("../models/Course");
const LessonProgress = require("../models/LessonProgress");
const Enrollment = require("../models/Enrollment");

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
    // Sử dụng .lean() để chuyển Mongoose Document thành plain JS Object 
    // nhằm dễ dàng đính kèm thêm field mới.
    const course = await Course.findById(req.params.id).lean();
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // For loop qua từng lesson để lấy lessonProgress
    const lessonsWithProgress = await Promise.all(
      course.lessons.map(async (lesson) => {
        const filter = { lessonId: lesson._id };
        // Nếu route /:id được gắn thêm auth middleware (protect), sử dụng thêm userId
        if (req.user && req.user.id) {
          filter.userId = req.user.id;
        }

        const progress = await LessonProgress.findOne(filter);
        return {
          ...lesson,
          lessonProgress: progress || null
        };
      })
    );

    const courseData = {
      ...course,
      lessons: lessonsWithProgress,
    };

    res.json(courseData);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/courses/:id/lessons/:lessonId/status
const updateLessonStatus = async (req, res) => {
  try {
    const { id: courseId, lessonId } = req.params;
    const { status } = req.body;
    const userId = req.user.id;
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

    let progress = await LessonProgress.findOne({ lessonId, userId });
    if (!progress) {
      progress = new LessonProgress({ lessonId, userId, status });
    } else {
      progress.status = status;
    }
    await progress.save();

    res.json({ message: "Update lesson status success", progress });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// GET /api/courses/:id/lessons/:lessonId/progress
const getLessonProgress = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const userId = req.user.id;
    const progress = await LessonProgress.findOne({ lessonId, userId });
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
    const userId = req.user.id;

    const validStatuses = ["not-started", "in-progress", "completed"];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status. Expected one of: not-started, in-progress, completed",
      });
    }

    // Nếu không tồn tại thì tạo mới.
    const progress = await LessonProgress.findOneAndUpdate(
      { lessonId, userId },
      { status },
      { new: true, upsert: true }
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
    const userId = req.user.id;
    const result = await LessonProgress.deleteOne({ lessonId, userId });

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

// PUT /api/courses/:id/status
const updateCourseEnrollmentStatus = async (req, res) => {
  try {
    const { id: courseId } = req.params;
    const { status } = req.body;
    const userId = req.user.id;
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

    let enrollment = await Enrollment.findOne({ courseId, userId });
    if (!enrollment) {
      enrollment = new Enrollment({ courseId, userId, status });
    } else {
      enrollment.status = status;
    }
    await enrollment.save();

    res.json({ message: "Update course enrollment status success", enrollment });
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
  updateCourseEnrollmentStatus,
};
