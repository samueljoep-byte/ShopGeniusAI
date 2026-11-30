
import mongoose from "mongoose";
import dns from "node:dns";

export async function connectDB() {
  try {
    dns.setServers(["1.1.1.1", "8.8.8.8"]);

    const connection = await mongoose.connect(
      process.env.MONGODB_URI,
      {
        serverSelectionTimeoutMS: 15000,
      }
    );

    console.log(
      `MongoDB connected: ${connection.connection.host}`
    );

    return connection;
  } catch (error) {
    console.error("MongoDB connection failed!");
    console.error(error.message);

    // Let the caller decide how to handle the failure.
    throw error;
  }
}
