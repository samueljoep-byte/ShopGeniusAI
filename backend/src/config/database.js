
import mongoose from "mongoose";
import dns from "node:dns";

export async function connectDB(
  uri = process.env.MONGODB_URI,
  options = {}
) {
  try {
    if (!uri) {
      throw new Error("MongoDB connection URI is missing.");
    }

    dns.setServers(["1.1.1.1", "8.8.8.8"]);

    const connection = await mongoose.connect(uri, {
      ...options,
      serverSelectionTimeoutMS: 15000,
    });

    console.log(
      `MongoDB connected: ${connection.connection.host}`
    );

    console.log(
      `MongoDB database: ${connection.connection.name}`
    );

    return connection;
  } catch (error) {
    console.error("MongoDB connection failed!");
    console.error(error.message);
    throw error;
  }
}
