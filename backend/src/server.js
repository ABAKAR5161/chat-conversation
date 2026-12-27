import "dotenv/config"; // En premier : les autres modules lisent process.env.
import http from "node:http";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import connectDB from "./config/db.js";
import { initSocket } from "./socket/socket.js";

const PORT = process.env.PORT || 5000;
const SHUTDOWN_TIMEOUT_MS = 10_000;

const startServer = async () => {
  for (const name of ["MONGO_URI", "JWT_SECRET"]) {
    if (!process.env[name]) {
      throw new Error(`Missing required environment variable: ${name}`);
    }
  }

  const server = http.createServer(createApp());
  const io = initSocket(server);

  const shutdown = async () => {
    setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
    await io.close(); // Ferme aussi le serveur HTTP.
    await mongoose.disconnect();
    process.exit(0);
  };
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);

  await connectDB();
  server.listen(PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
