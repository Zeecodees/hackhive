import { setServers } from "node:dns";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import path from "path";
import { createServer as createViteServer } from "vite";
import { connectDB } from "./server/db.js";

import hackathonRoutes from "./server/routes/hackathonRoutes.js";
import userRoutes from "./server/routes/userRoutes.js";

import announcementRoutes from "./server/routes/announcementRoutes.js";
import adminRoutes from "./server/routes/adminRoutes.js";

import mongoose from "mongoose";

// Use public DNS servers so MongoDB Atlas SRV lookup works
setServers(["8.8.8.8", "1.1.1.1"]);

dotenv.config();

async function startServer() {
  const app = express();

  const PORT = process.env.PORT
    ? parseInt(process.env.PORT, 10)
    : 3000;

  // Connect to MongoDB Atlas and seed initial data
  try {
    await connectDB();
  } catch (error: any) {
    console.error("====================================================");
    console.error(
      "[MongoDB Atlas] Notice: Database connection not established on startup."
    );
    console.error(error?.message || error);
    console.error(
      "[MongoDB Atlas] Check MONGODB_URI in your .env file."
    );
    console.error("====================================================");
  }

  // Express JSON & CORS
  app.use(cors());
  app.use(express.json());

  // REST API Routes
  app.use("/api/hackathons", hackathonRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/auth", userRoutes);
  
  app.use("/api/announcements", announcementRoutes);
  app.use("/api/admin", adminRoutes);

  // Database health check
  app.get("/api/health", (req, res) => {
    const isConnected = mongoose.connection.readyState === 1;

    res.json({
      status: "ok",
      project: "HackHive ",
      mongodb: {
        connected: isConnected,
        state: isConnected ? "connected" : "disconnected",
        dbName: isConnected
          ? mongoose.connection.name ||
            mongoose.connection.db?.databaseName
          : null,
      },
    });
  });

  // Vite development server / production static files
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
      },
      appType: "spa",
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");

    app.use(express.static(distPath));

    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Start server
  app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `HackHive Express Backend running on http://localhost:${PORT}`
    );
  });
}

startServer();