import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGO_URI;

  if (uri) {
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("MONGO_URI is required in production");
  }

  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const memoryServer = await MongoMemoryServer.create();
  await mongoose.connect(memoryServer.getUri());
  console.warn(
    "No MONGO_URI set — using an in-memory MongoDB for local development. Data will NOT persist across restarts. Set MONGO_URI in .env to use a real database."
  );

  process.on("SIGINT", async () => {
    await mongoose.disconnect();
    await memoryServer.stop();
    process.exit(0);
  });
}
