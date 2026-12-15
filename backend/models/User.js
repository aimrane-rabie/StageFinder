import mongoose from "mongoose";
import { resumeSchema } from "./resumeSchema.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email is invalid"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ["student", "company"],
        message: "Role must be student or company",
      },
      required: [true, "Role is required"],
    },
    skills: {
      type: [String],
      default: [],
    },
    education: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    cv: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000,
    },
    resume: {
      type: resumeSchema,
      default: null,
    },
    companyName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000,
    },
    city: {
      type: String,
      default: "",
      trim: true,
      maxlength: 80,
    },
    passwordChangedAt: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, result) => {
        delete result.password;
        delete result.passwordChangedAt;
        delete result.__v;
        return result;
      },
    },
  },
);

userSchema.index({ role: 1, city: 1 });

const User = mongoose.model("User", userSchema);

export default User;
