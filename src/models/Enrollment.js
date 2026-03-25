const mongoose = require("mongoose");

const STATUS_ENUM = ["not-started", "in-progress", "completed"];



const enrollmentSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    status: {
      type: String,
      enum: STATUS_ENUM,
      default: "not-started",
    },
  },
  {
    timestamps: true,
    collection: "Enrollment",
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = ret._id;
        delete ret._id;
      },
    },
  }
);

module.exports = mongoose.model("Enrollment", enrollmentSchema);