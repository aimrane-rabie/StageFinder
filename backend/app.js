import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import internshipRoutes from "./routes/internshipRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import { getConfig } from "./config/env.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import AppError from "./utils/AppError.js";

export const createApp = () => {
  const config = getConfig();
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || config.clientUrls.includes(origin)) {
          callback(null, true);
          return;
        }

        callback(new AppError("Origin is not allowed by CORS", 403));
      },
    }),
  );
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "StageFinder API is running",
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/internships", internshipRoutes);
  app.use("/api/applications", applicationRoutes);
  app.use("/api/conversations", conversationRoutes);
  app.use("/api/recommendations", recommendationRoutes);
  app.use("/api/dashboard", dashboardRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

export default createApp;
