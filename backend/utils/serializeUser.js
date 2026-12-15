import { serializeResume } from "./serializeResume.js";

export const serializeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  skills: user.skills || [],
  education: user.education || "",
  cv: user.cv || "",
  resume: serializeResume(user.resume),
  companyName: user.companyName || "",
  description: user.description || "",
  city: user.city || "",
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const serializePublicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  role: user.role,
  skills: user.skills || [],
  education: user.education || "",
  companyName: user.companyName || "",
  description: user.description || "",
  city: user.city || "",
});

export const serializeCompany = (user) => ({
  id: user._id.toString(),
  name: user.name,
  companyName: user.companyName || user.name,
  description: user.description || "",
  city: user.city || "",
});
