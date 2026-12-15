import mongoose from "mongoose";

const internshipSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: 5000,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Company is required"],
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
      maxlength: 80,
    },
    duration: {
      type: String,
      required: [true, "Duration is required"],
      trim: true,
      maxlength: 80,
    },
    requiredSkills: {
      type: [String],
      required: [true, "Required skills are required"],
      validate: {
        validator: (skills) => Array.isArray(skills) && skills.length > 0,
        message: "At least one required skill is needed",
      },
    },
    status: {
      type: String,
      enum: {
        values: ["open", "closed"],
        message: "Status must be open or closed",
      },
      default: "open",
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

internshipSchema.index({ status: 1, createdAt: -1 });
internshipSchema.index({ city: 1 });
internshipSchema.index({ companyId: 1, createdAt: -1 });

const Internship = mongoose.model("Internship", internshipSchema);

export default Internship;
