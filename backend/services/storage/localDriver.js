import { createReadStream as createFileStream } from "node:fs";
import { access, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import AppError from "../../utils/AppError.js";

const resolveKey = (baseDir, key) => {
  const filePath = path.resolve(baseDir, key);
  const relative = path.relative(baseDir, filePath);

  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new AppError("Invalid resume file reference", 400);
  }

  return filePath;
};

export const createLocalDriver = (config) => {
  const baseDir = config.uploadDir;

  return {
    save: async (buffer, { key }) => {
      const filePath = resolveKey(baseDir, key);
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, buffer);
      return key;
    },

    createReadStream: async (key) => {
      const filePath = resolveKey(baseDir, key);

      try {
        await access(filePath);
      } catch {
        throw new AppError("Resume file not found", 404);
      }

      return createFileStream(filePath);
    },

    exists: async (key) => {
      try {
        await access(resolveKey(baseDir, key));
        return true;
      } catch {
        return false;
      }
    },

    remove: async (key) => {
      try {
        await rm(resolveKey(baseDir, key), { force: true });
      } catch {
        // Removal is best effort; a stale file is harmless.
      }
    },
  };
};
