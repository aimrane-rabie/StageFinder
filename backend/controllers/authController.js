import bcrypt from "bcryptjs";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { createToken } from "../utils/token.js";
import { serializeUser } from "../utils/serializeUser.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  removeResumeForUser,
  saveResumeForUser,
  sendResume,
} from "../services/resumeService.js";

const PROFILE_FIELDS = {
  student: ["name", "city", "skills", "education", "cv"],
  company: ["name", "city", "companyName", "description"],
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, skills, education, companyName, description, city } = req.body;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError("Email already registered", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role,
    skills: role === "student" ? skills : [],
    education: role === "student" ? education : "",
    companyName: role === "company" ? companyName : "",
    description: role === "company" ? description : "",
    city,
  });

  const token = createToken(user);

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: {
      token,
      user: serializeUser(user),
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = createToken(user);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      token,
      user: serializeUser(user),
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: serializeUser(req.user),
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = PROFILE_FIELDS[req.user.role];
  const requestedFields = Object.keys(req.body);
  const forbiddenFields = requestedFields.filter((field) => !allowedFields.includes(field));

  if (forbiddenFields.length > 0) {
    throw new AppError(`Fields not allowed for your account: ${forbiddenFields.join(", ")}`, 400);
  }

  requestedFields.forEach((field) => {
    req.user[field] = req.body[field];
  });

  await req.user.save();

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: {
      user: serializeUser(req.user),
    },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

  if (!isPasswordValid) {
    throw new AppError("Current password is incorrect", 401);
  }

  user.password = await bcrypt.hash(newPassword, 12);
  user.passwordChangedAt = new Date(Date.now() - 1000);
  await user.save();

  const token = createToken(user);

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
    data: {
      token,
    },
  });
});

export const uploadMyResume = asyncHandler(async (req, res) => {
  await saveResumeForUser(req.user, req.file);

  res.status(201).json({
    success: true,
    message: "Resume uploaded successfully",
    data: {
      user: serializeUser(req.user),
    },
  });
});

export const deleteMyResume = asyncHandler(async (req, res) => {
  const removed = await removeResumeForUser(req.user);

  if (!removed) {
    throw new AppError("No resume uploaded", 404);
  }

  res.status(200).json({
    success: true,
    message: "Resume removed successfully",
    data: {
      user: serializeUser(req.user),
    },
  });
});

export const downloadMyResume = asyncHandler(async (req, res) => {
  if (!req.user.resume?.key) {
    throw new AppError("No resume uploaded", 404);
  }

  await sendResume(res, req.user.resume);
});

