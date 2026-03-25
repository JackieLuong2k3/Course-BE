const mongoose = require("mongoose");
const User = require("../models/User");
const Course = require("../models/Course");
const LessonProgress = require("../models/LessonProgress");
const Enrollment = require("../models/Enrollment");

const createUser = async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getUsers = async (_req, res) => {
  try {
    const users = await User.find()
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate("enrolledCourses");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const [user, course] = await Promise.all([
      User.findById(userId),
      Course.findById(courseId),
    ]);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (!user.enrolledCourses.some((id) => id.toString() === courseId)) {
      user.enrolledCourses.push(courseId);
      await user.save();
    }

    const updated = await User.findById(userId).populate("enrolledCourses");
    res.json({ message: "Enroll success", user: updated });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getUserEnrolledCourses = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("enrolledCourses");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const courseIds = user.enrolledCourses || [];
    if (courseIds.length === 0) {
      return res.json({ courses: [] });
    }

    // "Populate" lesson progress via $lookup:
    // - Course.lessons._id (ObjectId of lesson subdoc)
    // - LessonProgress._id (we insert progress documents keyed by lessonId)
    const courses = await Course.aggregate([
      { $match: { _id: { $in: courseIds } } },
      {
        $lookup: {
          from: Enrollment.collection.name,
          let: { courseId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$courseId", "$$courseId"] },
                    { $eq: ["$userId", new mongoose.Types.ObjectId(req.user.id)] },
                  ],
                },
              },
            },
          ],
          as: "enrollmentData",
        },
      },
      {
        $set: {
          enrollmentStatus: {
            $ifNull: [{ $arrayElemAt: ["$enrollmentData.status", 0] }, "not-started"],
          },
        },
      },
      { $project: { enrollmentData: 0 } },
      { $unwind: "$lessons" },
      {
        $lookup: {
          from: LessonProgress.collection.name,
          let: { lessonId: "$lessons._id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$lessonId", "$$lessonId"] },
                    { $eq: ["$userId", new mongoose.Types.ObjectId(req.user.id)] }
                  ]
                }
              }
            }
          ],
          as: "lessonProgress",
        },
      },
      {
        $set: {
          "lessons.status": {
            $ifNull: [
              { $arrayElemAt: ["$lessonProgress.status", 0] },
              "not-started",
            ],
          },
        },
      },

      { $project: { lessonProgress: 0 } },
      {
        $group: {
          _id: "$_id",
          doc: { $first: "$$ROOT" },
          lessons: { $push: "$lessons" },
        },
      },
      { $set: { "doc.lessons": "$lessons" } },
      { $replaceRoot: { newRoot: "$doc" } },
    ]);

    // Map _id -> id so it matches your frontend interface.
    const serializedCourses = courses.map((course) => ({
      ...course,
      id: course._id.toString(),
      lessons: (course.lessons || []).map((lesson) => ({
        ...lesson,
        id: lesson._id?.toString?.() ?? lesson.id,
      })),
    }));

    res.json({ courses: serializedCourses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  enrollCourse,
  getUserEnrolledCourses,
};
