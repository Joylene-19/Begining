import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProjectSchema, insertServerStatusSchema, insertProjectStatsSchema, loginSchema, signupSchema, insertTaskSchema, insertTaskApplicationSchema, insertReviewSchema } from "@shared/schema";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import htmlPdf from "html-pdf-node";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-here-please-change-in-production";

// Middleware to verify JWT token
const verifyToken = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  
  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const validation = signupSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const { name, email, password, role } = validation.data;

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ error: "User already exists with this email" });
      }

      // Hash password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Create user
      const user = await storage.createUser({
        name,
        email,
        password: hashedPassword,
        role,
      });

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      // Return user info and token (excluding password)
      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json({
        user: userWithoutPassword,
        token,
      });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const validation = loginSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const { email, password } = validation.data;

      // Find user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      // Return user info and token (excluding password)
      const { password: _, ...userWithoutPassword } = user;
      res.json({
        user: userWithoutPassword,
        token,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Failed to login" });
    }
  });

  // Task routes
  app.get("/api/tasks", verifyToken, async (req: any, res) => {
    try {
      const { role, userId } = req.user;
      let tasks;

      if (role === "ngo") {
        tasks = await storage.getTasksByNgo(userId);
      } else if (role === "volunteer") {
        tasks = await storage.getTasksForVolunteer(userId);
      } else {
        tasks = await storage.getTasks();
      }

      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", verifyToken, async (req: any, res) => {
    try {
      const { role, userId } = req.user;
      
      if (role !== "ngo") {
        return res.status(403).json({ error: "Only NGOs can create tasks" });
      }

      const validation = insertTaskSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const taskData = { ...validation.data, postedBy: userId };
      const task = await storage.createTask(taskData);
      res.status(201).json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  app.put("/api/tasks/:id", verifyToken, async (req: any, res) => {
    try {
      const taskId = parseInt(req.params.id);
      const { role, userId } = req.user;

      const task = await storage.getTask(taskId);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }

      // Check permissions
      if (role === "ngo" && task.postedBy !== userId) {
        return res.status(403).json({ error: "You can only update your own tasks" });
      }

      const updates = req.body;
      const updatedTask = await storage.updateTask(taskId, updates);
      res.json(updatedTask);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  // Task application routes
  app.post("/api/tasks/:id/apply", verifyToken, async (req: any, res) => {
    try {
      const taskId = parseInt(req.params.id);
      const { role, userId } = req.user;

      if (role !== "volunteer") {
        return res.status(403).json({ error: "Only volunteers can apply to tasks" });
      }

      const application = await storage.createTaskApplication({
        taskId,
        volunteerId: userId,
        status: "pending"
      });

      res.status(201).json(application);
    } catch (error) {
      console.error("Error applying to task:", error);
      res.status(500).json({ error: "Failed to apply to task" });
    }
  });

  app.get("/api/my-applications", verifyToken, async (req: any, res) => {
    try {
      const { role, userId } = req.user;

      if (role !== "volunteer") {
        return res.status(403).json({ error: "Only volunteers can view applications" });
      }

      const applications = await storage.getVolunteerApplications(userId);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching applications:", error);
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  app.put("/api/applications/:id", verifyToken, async (req: any, res) => {
    try {
      const applicationId = parseInt(req.params.id);
      const { status } = req.body;

      const application = await storage.updateTaskApplication(applicationId, { status });
      res.json(application);
    } catch (error) {
      console.error("Error updating application:", error);
      res.status(500).json({ error: "Failed to update application" });
    }
  });

  // Review routes
  app.post("/api/reviews", verifyToken, async (req: any, res) => {
    try {
      const { userId } = req.user;
      const validation = insertReviewSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const reviewData = { ...validation.data, reviewerId: userId };
      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  // Certificate generation route
  app.post("/api/certificates/generate", verifyToken, async (req: any, res) => {
    try {
      const { taskId, volunteerId } = req.body;
      const { role, userId } = req.user;

      if (role !== "ngo") {
        return res.status(403).json({ error: "Only NGOs can generate certificates" });
      }

      const task = await storage.getTask(taskId);
      const volunteer = await storage.getUser(volunteerId);
      const ngo = await storage.getUser(userId);

      if (!task || !volunteer || !ngo) {
        return res.status(404).json({ error: "Task, volunteer, or NGO not found" });
      }

      // Generate certificate HTML
      const certificateHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Times New Roman', serif; text-align: center; padding: 50px; }
            .certificate { border: 10px solid #0066cc; padding: 40px; max-width: 800px; margin: 0 auto; }
            .title { font-size: 48px; color: #0066cc; margin-bottom: 20px; }
            .subtitle { font-size: 24px; margin-bottom: 30px; }
            .recipient { font-size: 36px; color: #333; margin: 30px 0; font-weight: bold; }
            .details { font-size: 18px; margin: 20px 0; line-height: 1.6; }
            .signature { margin-top: 50px; }
            .date { margin-top: 30px; font-size: 16px; }
          </style>
        </head>
        <body>
          <div class="certificate">
            <h1 class="title">CERTIFICATE OF APPRECIATION</h1>
            <p class="subtitle">This certificate is awarded to</p>
            <h2 class="recipient">${volunteer.name}</h2>
            <p class="details">
              For successfully completing the volunteer task<br>
              <strong>"${task.title}"</strong><br>
              organized by ${ngo.name}<br>
              Duration: ${task.hours} hour(s)
            </p>
            <div class="signature">
              <p>____________________</p>
              <p>${ngo.name}</p>
              <p>Authorized Signature</p>
            </div>
            <div class="date">
              <p>Date: ${new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </body>
        </html>
      `;

      // For demo purposes, we'll create a simple certificate record
      // In production, you would use a PDF generation service
      const certificateUrl = `certificate_${taskId}_${volunteerId}_${Date.now()}.pdf`;

      const certificate = await storage.createCertificate({
        taskId,
        volunteerId,
        ngoId: userId,
        certificateUrl
      });

      res.json({ 
        certificate, 
        message: "Certificate generated successfully",
        html: certificateHtml 
      });
    } catch (error) {
      console.error("Error generating certificate:", error);
      res.status(500).json({ error: "Failed to generate certificate" });
    }
  });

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
