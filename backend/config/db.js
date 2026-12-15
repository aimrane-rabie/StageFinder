import mongoose from "mongoose";

const connectDB = async (uri, options = {}) => {
  mongoose.set("strictQuery", true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
    ...options,
  });

  return mongoose.connection;
};

export default connectDB;
