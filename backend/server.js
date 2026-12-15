import mongoose from "mongoose";
import createApp from "./app.js";
import connectDB from "./config/db.js";
import { getConfig } from "./config/env.js";

const startServer = async () => {
  const config = getConfig();

  await connectDB(config.mongoUri);

  const app = createApp();
  const server = app.listen(config.port, () => {
    console.log(`StageFinder API listening on port ${config.port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

startServer().catch((error) => {
  console.error(error);
  process.exit(1);
});
