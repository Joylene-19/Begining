import { 
  users, 
  projects, 
  serverStatus, 
  projectStats,
  type User, 
  type InsertUser,
  type Project,
  type InsertProject,
  type ServerStatus,
  type InsertServerStatus,
  type ProjectStats,
  type InsertProjectStats
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Project methods
  getProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  
  // Server status methods
  getServerStatus(): Promise<ServerStatus[]>;
  updateServerStatus(status: InsertServerStatus): Promise<ServerStatus>;
  
  // Project stats methods
  getProjectStats(projectId: number): Promise<ProjectStats | undefined>;
  updateProjectStats(stats: InsertProjectStats): Promise<ProjectStats>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private projects: Map<number, Project>;
  private serverStatuses: Map<string, ServerStatus>;
  private projectStats: Map<number, ProjectStats>;
  private currentUserId: number;
  private currentProjectId: number;
  private currentServerStatusId: number;
  private currentProjectStatsId: number;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.serverStatuses = new Map();
    this.projectStats = new Map();
    this.currentUserId = 1;
    this.currentProjectId = 1;
    this.currentServerStatusId = 1;
    this.currentProjectStatsId = 1;

    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample project
    const sampleProject: Project = {
      id: 1,
      name: "Full-Stack Project",
      description: "React + Express + PostgreSQL + Tailwind CSS + Shadcn UI",
      techStack: ["React", "Express", "PostgreSQL", "Tailwind CSS", "Shadcn UI"],
      status: "development",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.projects.set(1, sampleProject);

    // Create sample server statuses
    const frontendStatus: ServerStatus = {
      id: 1,
      service: "Frontend",
      status: "running",
      port: 5000,
      lastChecked: new Date(),
    };
    const backendStatus: ServerStatus = {
      id: 2,
      service: "Backend",
      status: "running",
      port: 5000,
      lastChecked: new Date(),
    };
    const databaseStatus: ServerStatus = {
      id: 3,
      service: "Database",
      status: "running",
      port: null,
      lastChecked: new Date(),
    };
    
    this.serverStatuses.set("Frontend", frontendStatus);
    this.serverStatuses.set("Backend", backendStatus);
    this.serverStatuses.set("Database", databaseStatus);

    // Create sample project stats
    const sampleStats: ProjectStats = {
      id: 1,
      projectId: 1,
      components: 24,
      apiRoutes: 12,
      databaseModels: 5,
      pages: 8,
    };
    this.projectStats.set(1, sampleStats);

    this.currentProjectId = 2;
    this.currentServerStatusId = 4;
    this.currentProjectStatsId = 2;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      ...insertUser, 
      id, 
      role: insertUser.role || "volunteer",
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async getProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  async getProject(id: number): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = this.currentProjectId++;
    const project: Project = { 
      ...insertProject, 
      id, 
      status: insertProject.status || "development",
      description: insertProject.description || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.projects.set(id, project);
    return project;
  }

  async getServerStatus(): Promise<ServerStatus[]> {
    return Array.from(this.serverStatuses.values());
  }

  async updateServerStatus(insertStatus: InsertServerStatus): Promise<ServerStatus> {
    const existing = this.serverStatuses.get(insertStatus.service);
    if (existing) {
      const updated: ServerStatus = {
        ...existing,
        ...insertStatus,
        lastChecked: new Date(),
      };
      this.serverStatuses.set(insertStatus.service, updated);
      return updated;
    } else {
      const id = this.currentServerStatusId++;
      const status: ServerStatus = {
        ...insertStatus,
        id,
        port: insertStatus.port || null,
        lastChecked: new Date(),
      };
      this.serverStatuses.set(insertStatus.service, status);
      return status;
    }
  }

  async getProjectStats(projectId: number): Promise<ProjectStats | undefined> {
    return this.projectStats.get(projectId);
  }

  async updateProjectStats(insertStats: InsertProjectStats): Promise<ProjectStats> {
    const existing = Array.from(this.projectStats.values()).find(
      stats => stats.projectId === insertStats.projectId
    );
    
    if (existing) {
      const updated: ProjectStats = { ...existing, ...insertStats };
      this.projectStats.set(existing.id, updated);
      return updated;
    } else {
      const id = this.currentProjectStatsId++;
      const stats: ProjectStats = { 
        ...insertStats, 
        id,
        projectId: insertStats.projectId || null,
        components: insertStats.components || null,
        apiRoutes: insertStats.apiRoutes || null,
        databaseModels: insertStats.databaseModels || null,
        pages: insertStats.pages || null
      };
      this.projectStats.set(id, stats);
      return stats;
    }
  }
}

export const storage = new MemStorage();
