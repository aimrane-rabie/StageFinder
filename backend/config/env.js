import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const requiredKeys = ["MONGO_URI", "JWT_SECRET"];
const STORAGE_DRIVERS = ["local", "s3"];

export const getConfig = () => {
  const missing = requiredKeys.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }

  const clientUrls = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const storageDriver = (process.env.STORAGE_DRIVER || "local").trim().toLowerCase();

  if (!STORAGE_DRIVERS.includes(storageDriver)) {
    throw new Error(`STORAGE_DRIVER must be one of: ${STORAGE_DRIVERS.join(", ")}`);
  }

  const resumeMaxMb = Number(process.env.RESUME_MAX_MB || 5);

  return {
    port: Number(process.env.PORT) || 5000,
    mongoUri: process.env.MONGO_URI,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
    jwtIssuer: process.env.JWT_ISSUER || "stagefinder",
    jwtAudience: process.env.JWT_AUDIENCE || "stagefinder-client",
    clientUrls,
    nodeEnv: process.env.NODE_ENV || "development",
    isTest: process.env.NODE_ENV === "test",
    storageDriver,
    uploadDir: path.resolve(process.env.UPLOAD_DIR || "uploads"),
    resumeMaxBytes: Math.max(1, resumeMaxMb) * 1024 * 1024,
    s3: {
      bucket: process.env.S3_BUCKET || "",
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT || "",
      accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
    },
  };
};
