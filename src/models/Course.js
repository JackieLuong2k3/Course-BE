const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema(
  {
    // interface: Lesson { id, courseId, ... }
    courseId: String,
    title: String,
    duration: { type: Number, required: true }, // minutes
    url: String,
    description: String,
    status: {
      type: String,
      enum: ["not-started", "completed"],
      default: "not-started",
    },
    order: { type: Number, required: true },
  },
  { _id: true }
);

const courseSchema = new mongoose.Schema(
  {
    // interface: Course
    title: { type: String, required: true },
    description: { type: String, required: true },
    thumbnail: { type: String, required: true },
    level: {
      type: String,
      enum: ["S", "Pres", "TC", "MTC"],
      required: true,
    },
    kindOfCourse: {
      type: String,
      enum: ["IELTS", "TOEIC", "4SKILLS", "VSTEP"],
      required: true,
    },
    totalLessons: { type: Number, required: true },
    progress: { type: Number, required: true },
    status: {
      type: String,
      enum: ["not-started", "in-progress", "completed"],
      default: "not-started",
    },
    lessons: { type: [lessonSchema], default: [] },
  },
  {
    timestamps: true,
    collection: "Course",
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = ret._id;
        delete ret._id;
      },
    },
  }
);

lessonSchema.set("toJSON", {
  virtuals: true,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
  },
});

module.exports = mongoose.model("Course", courseSchema);