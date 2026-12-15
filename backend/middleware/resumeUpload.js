import multer from "multer";
import { getConfig } from "../config/env.js";
import AppError from "../utils/AppError.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: getConfig().resumeMaxBytes,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype !== "application/pdf") {
      callback(new AppError("Resume must be a PDF file", 400));
      return;
    }

    callback(null, true);
  },
});

export const resumeUpload = (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error) {
      next(error);
      return;
    }

    next();
  });
};
