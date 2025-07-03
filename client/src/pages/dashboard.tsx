import { useQuery } from "@tanstack/react-query";
import type { Project, ServerStatus, ProjectStats } from "@shared/schema";
import Navbar from "@/components/navbar";
import ProjectStructure from "@/components/project-structure";
import ServerStatusCard from "@/components/server-status";
import FeatureShowcase from "@/components/feature-showcase";
import CodePreview from "@/components/code-preview";
import GettingStarted from "@/components/getting-started";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: projects, isLoading: projectsLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: serverStatus, isLoading: statusLoading } = useQuery<ServerStatus[]>({
    queryKey: ["/api/server-status"],
  });

  const { data: projectStats, isLoading: statsLoading } = useQuery<ProjectStats>({
    queryKey: ["/api/project-stats/1"],
  });

  const currentProject = projects?.[0];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Project Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                {projectsLoading ? (
                  <Skeleton className="h-9 w-80" />
                ) : (
                  currentProject?.name || "Full-Stack Project"
                )}
              </h1>
              <p className="text-slate-600 mt-1">
                {projectsLoading ? (
                  <Skeleton className="h-5 w-96" />
                ) : (
                  currentProject?.description || "React + Express + PostgreSQL + Tailwind CSS + Shadcn UI"
                )}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                {currentProject?.status || "Development"}
              </Badge>
              <span className="text-sm text-slate-500">Last updated: 2 hours ago</span>
            </div>
          </div>
          
          {/* Tech Stack Badges */}
          <div className="flex flex-wrap gap-2 mb-6">
            {projectsLoading ? (
              <>
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-8 w-24" />
              </>
            ) : (
              currentProject?.techStack?.map((tech, index) => (
                <Badge key={index} variant="outline" className="px-3 py-1 bg-blue-100 text-blue-800">
                  {tech}
                </Badge>
              ))
            )}
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Project Structure */}
          <div className="lg:col-span-2">
            <ProjectStructure />
          </div>

          {/* Server Status and Stats */}
          <div className="space-y-6">
            <ServerStatusCard serverStatus={serverStatus} isLoading={statusLoading} />
            
            {/* Quick Stats */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Stats</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Components</span>
                    <span className="text-sm font-semibold text-slate-900">
                      {statsLoading ? <Skeleton className="h-4 w-6" /> : projectStats?.components || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">API Routes</span>
                    <span className="text-sm font-semibold text-slate-900">
                      {statsLoading ? <Skeleton className="h-4 w-6" /> : projectStats?.apiRoutes || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Database Models</span>
                    <span className="text-sm font-semibold text-slate-900">
                      {statsLoading ? <Skeleton className="h-4 w-6" /> : projectStats?.databaseModels || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Pages</span>
                    <span className="text-sm font-semibold text-slate-900">
                      {statsLoading ? <Skeleton className="h-4 w-6" /> : projectStats?.pages || 0}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Feature Showcase */}
        <FeatureShowcase />

        {/* Code Preview */}
        <CodePreview />

        {/* Getting Started */}
        <GettingStarted />
      </main>
    </div>
  );
}
