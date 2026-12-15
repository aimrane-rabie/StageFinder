import crypto from "node:crypto";
import path from "node:path";
import Application from "../models/Application.js";
import { RESUME_MIME_TYPE } from "../models/resumeSchema.js";
import AppError from "../utils/AppError.js";
import { getStorage } from "./storage/index.js";

const PDF_HEADER = "%PDF-";

const hasPdfSignature = (buffer) =>
  Buffer.isBuffer(buffer) &&
  buffer.length >= PDF_HEADER.length &&
  buffer.subarray(0, PDF_HEADER.length).toString("ascii") === PDF_HEADER;

export const sanitizeResumeName = (name = "") => {
  const baseName = path
    .basename(String(name))
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();
  const cleaned = baseName.replace(/[^\w.\- ()]/g, "_").slice(0, 140);

  if (!cleaned || cleaned === "." || cleaned === "..") {
    return "resume.pdf";
  }

  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
};

const removeResumeIfUnused = async (key) => {
  if (!key) {
    return;
  }

  try {
    const referenced = await Application.exists({ "resumeSnapshot.key": key });

    if (referenced) {
      return;
    }

    const storage = await getStorage();
    await storage.remove(key);
  } catch (error) {
    if (process.env.NODE_ENV !== "test") {
      console.error("Failed to clean up resume file", key, error);
    }
  }
};

export const saveResumeForUser = async (user, file) => {
  if (!file?.buffer) {
    throw new AppError("Resume file is required", 400);
  }

  if (!hasPdfSignature(file.buffer)) {
    throw new AppError("Resume must be a valid PDF file", 400);
  }

  const key = `resumes/${user._id.toString()}/${crypto.randomUUID()}.pdf`;
  const storage = await getStorage();
  await storage.save(file.buffer, { key, contentType: RESUME_MIME_TYPE });

  const previousKey = user.resume?.key;

  user.resume = {
    key,
    originalName: sanitizeResumeName(file.originalname),
    mimeType: RESUME_MIME_TYPE,
    size: file.size,
    uploadedAt: new Date(),
  };
  await user.save();

  if (previousKey && previousKey !== key) {
    await removeResumeIfUnused(previousKey);
  }

  return user.resume;
};

export const removeResumeForUser = async (user) => {
  const key = user.resume?.key;

  if (!key) {
    return false;
  }

  user.resume = null;
  await user.save();
  await removeResumeIfUnused(key);

  return true;
};

export const sendResume = async (res, resume) => {
  const storage = await getStorage();
  const stream = await storage.createReadStream(resume.key);
  const originalName = resume.originalName || "resume.pdf";
  const asciiName = originalName.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");

  res.setHeader("Content-Type", RESUME_MIME_TYPE);
  res.setHeader("Content-Length", String(resume.size));
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(originalName)}`,
  );
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  stream.on("error", () => {
    res.destroy();
  });
  stream.pipe(res);
};

export const isPdfSignature = hasPdfSignature;
