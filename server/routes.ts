import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";

export async function registerRoutes(app: Express): Promise<Server> {
  // sets up /api/register, /api/login, /api/logout, /api/user
  setupAuth(app);

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  // Setup endpoint - Can be used to initialize default data
  app.get("/api/setup", (_req, res) => {
    res.status(200).json({ setup: "completed" });
  });

  // Additional endpoints will be implemented in later phases

  const httpServer = createServer(app);

  return httpServer;
}
