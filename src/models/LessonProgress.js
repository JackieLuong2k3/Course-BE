const mongoose = require("mongoose");

const STATUS_ENUM = ["not-started", "in-progress", "completed"];

// LessonProgress table chỉ giữ status theo id của document.
// `id` là virtual từ `_id` để match interface phía client.
const lessonProgressSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: STATUS_ENUM,
      default: "not-started",
    },
  },
  {
    timestamps: true,
    collection: "LessonProgress",
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = ret._id;
        delete ret._id;
      },
    },
  }
);

module.exports = mongoose.model("LessonProgress", lessonProgressSchema);