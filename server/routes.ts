import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProjectSchema, insertServerStatusSchema, insertProjectStatsSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Projects routes
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const project = await storage.getProject(id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const validation = insertProjectSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }
      const project = await storage.createProject(validation.data);
      res.status(201).json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  // Server status routes
  app.get("/api/server-status", async (req, res) => {
    try {
      const statuses = await storage.getServerStatus();
      res.json(statuses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch server status" });
    }
  });

  app.post("/api/server-status", async (req, res) => {
    try {
      const validation = insertServerStatusSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }
      const status = await storage.updateServerStatus(validation.data);
      res.json(status);
    } catch (error) {
      res.status(500).json({ error: "Failed to update server status" });
    }
  });

  // Project stats routes
  app.get("/api/project-stats/:projectId", async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const stats = await storage.getProjectStats(projectId);
      if (!stats) {
        return res.status(404).json({ error: "Project stats not found" });
      }
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch project stats" });
    }
  });

  app.post("/api/project-stats", async (req, res) => {
    try {
      const validation = insertProjectStatsSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }
      const stats = await storage.updateProjectStats(validation.data);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to update project stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
