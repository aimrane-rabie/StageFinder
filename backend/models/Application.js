import mongoose from "mongoose";
import { resumeSchema } from "./resumeSchema.js";

export const APPLICATION_STATUSES = [
  "sent",
  "viewed",
  "interview",
  "accepted",
  "rejected",
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const applicationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Student is required"],
    },
    internshipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Internship",
      required: [true, "Internship is required"],
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    cityMatch: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "sent",
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    coverLetter: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000,
    },
    resumeSnapshot: {
      type: resumeSchema,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, result) => {
        delete result.__v;
        return result;
      },
    },
  },
);

applicationSchema.index({ studentId: 1, internshipId: 1 }, { unique: true });
applicationSchema.index({ internshipId: 1, status: 1 });
applicationSchema.index({ studentId: 1, createdAt: -1 });

const Application = mongoose.model("Application", applicationSchema);

export default Application;
