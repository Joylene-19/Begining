import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Task, TaskApplication } from "@shared/schema";
import { Heart, Search, Clock, MapPin, LogOut, Calendar, Star, Users } from "lucide-react";

export default function VolunteerDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Fetch available tasks
  const { data: tasks = [], isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    enabled: !!user
  });

  // Fetch my applications
  const { data: applications = [], isLoading: applicationsLoading } = useQuery<TaskApplication[]>({
    queryKey: ["/api/my-applications"],
    enabled: !!user
  });

  // Apply to task mutation
  const applyMutation = useMutation({
    mutationFn: async (taskId: number) => {
      const response = await apiRequest("POST", `/api/tasks/${taskId}/apply`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-applications"] });
      setSelectedTask(null);
      toast({
        title: "Success",
        description: "Application submitted successfully!"
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit application",
        variant: "destructive"
      });
    }
  });

  const handleApply = (task: Task) => {
    setSelectedTask(task);
  };

  const confirmApply = () => {
    if (selectedTask) {
      applyMutation.mutate(selectedTask.id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>;
      case "approved":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive" className="bg-red-50 text-red-700 border-red-200">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Filter tasks to show only those not already applied to
  const appliedTaskIds = applications.map(app => app.taskId);
  const availableTasks = tasks.filter(task => !appliedTaskIds.includes(task.id));

  const pendingApplications = applications.filter(app => app.status === "pending").length;
  const approvedApplications = applications.filter(app => app.status === "approved").length;
  const completedTasks = applications.filter(app => app.status === "approved").length; // Simplified for demo

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <Heart className="text-white" size={16} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Volunteer Dashboard</h1>
                <p className="text-sm text-slate-600">Welcome back, {user?.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="bg-green-100 text-green-800">
                {user?.role?.toUpperCase()}
              </Badge>
              <Button variant="ghost" onClick={logout}>
                <LogOut size={16} className="mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{pendingApplications}</div>
                <div className="text-sm text-slate-600">Pending Applications</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{approvedApplications}</div>
                <div className="text-sm text-slate-600">Approved Tasks</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">{completedTasks}</div>
                <div className="text-sm text-slate-600">Completed Tasks</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600">{availableTasks.length}</div>
                <div className="text-sm text-slate-600">Available Tasks</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Available Opportunities */}
          <Card>
            <CardHeader>
              <CardTitle>Available Opportunities</CardTitle>
            </CardHeader>
            <CardContent>
              {tasksLoading ? (
                <div className="flex justify-center py-8">
                  <div className="text-slate-600">Loading opportunities...</div>
                </div>
              ) : availableTasks.length === 0 ? (
                <div className="text-center py-8 text-slate-600">
                  <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No available opportunities at the moment.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {availableTasks.map((task) => (
                    <div key={task.id} className="border rounded-lg p-4 bg-white">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-slate-900">{task.title}</h4>
                          <p className="text-sm text-slate-600 mt-1">{task.description}</p>
                          <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <MapPin size={12} />
                              {task.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock size={12} />
                              {task.hours || 0} hours
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar size={12} />
                              {new Date(task.date).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="mt-2">
                            <span className="text-xs text-slate-500">Skills: {task.requiredSkills.join(", ")}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge variant="secondary">{task.status}</Badge>
                          <Button 
                            size="sm" 
                            className="bg-green-500 hover:bg-green-600"
                            onClick={() => handleApply(task)}
                          >
                            Apply
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* My Applications */}
          <Card>
            <CardHeader>
              <CardTitle>My Applications</CardTitle>
            </CardHeader>
            <CardContent>
              {applicationsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="text-slate-600">Loading applications...</div>
                </div>
              ) : applications.length === 0 ? (
                <div className="text-center py-8 text-slate-600">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No applications yet. Apply to some tasks to get started!</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {applications.map((application) => {
                    const task = tasks.find(t => t.id === application.taskId);
                    return (
                      <div key={application.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div>
                          <h4 className="font-medium text-slate-900">{task?.title || "Unknown Task"}</h4>
                          <p className="text-sm text-slate-600">Applied on {new Date(application.appliedAt || "").toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(application.status)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Application Confirmation Dialog */}
        <Dialog open={!!selectedTask} onOpenChange={() => setSelectedTask(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Application</DialogTitle>
            </DialogHeader>
            {selectedTask && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium">{selectedTask.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{selectedTask.description}</p>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {selectedTask.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {selectedTask.hours || 0} hours
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={14} />
                    {new Date(selectedTask.date).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <p className="text-sm"><strong>Required Skills:</strong> {selectedTask.requiredSkills.join(", ")}</p>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setSelectedTask(null)}>Cancel</Button>
                  <Button 
                    onClick={confirmApply}
                    disabled={applyMutation.isPending}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    {applyMutation.isPending ? "Applying..." : "Confirm Application"}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}