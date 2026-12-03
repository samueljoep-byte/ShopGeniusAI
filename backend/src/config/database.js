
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

    // Optional DNS override for environments with DNS resolution issues.
    // Configure MONGODB_DNS_SERVERS as comma-separated IP addresses if needed.
    const dnsServers = process.env.MONGODB_DNS_SERVERS
      ?.split(",")
      .map((server) => server.trim())
      .filter(Boolean);

    if (dnsServers?.length) {
      dns.setServers(dnsServers);
    }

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
