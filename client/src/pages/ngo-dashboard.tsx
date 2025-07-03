import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Users, Calendar, Plus, LogOut } from "lucide-react";

export default function NGODashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <Building2 className="text-white" size={16} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">NGO Dashboard</h1>
                <p className="text-sm text-slate-600">Welcome back, {user?.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="bg-blue-100 text-blue-800">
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
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Create Opportunity</h3>
                  <p className="text-sm text-slate-600">Post new volunteer opportunities</p>
                </div>
                <Button className="bg-blue-500 hover:bg-blue-600">
                  <Plus size={16} className="mr-2" />
                  Create
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Manage Volunteers</h3>
                  <p className="text-sm text-slate-600">View and manage applications</p>
                </div>
                <Button variant="outline">
                  <Users size={16} className="mr-2" />
                  Manage
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Schedule Events</h3>
                  <p className="text-sm text-slate-600">Plan volunteer activities</p>
                </div>
                <Button variant="outline">
                  <Calendar size={16} className="mr-2" />
                  Schedule
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">12</div>
                <div className="text-sm text-slate-600">Active Opportunities</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">45</div>
                <div className="text-sm text-slate-600">Registered Volunteers</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600">8</div>
                <div className="text-sm text-slate-600">Pending Applications</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">156</div>
                <div className="text-sm text-slate-600">Hours Volunteered</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-slate-900">New volunteer application</h4>
                  <p className="text-sm text-slate-600">Sarah Johnson applied for Community Garden project</p>
                </div>
                <div className="text-sm text-slate-500">2 hours ago</div>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-slate-900">Opportunity completed</h4>
                  <p className="text-sm text-slate-600">Beach Cleanup event was successfully completed</p>
                </div>
                <div className="text-sm text-slate-500">1 day ago</div>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-slate-900">New opportunity posted</h4>
                  <p className="text-sm text-slate-600">Food Bank Assistance opportunity is now live</p>
                </div>
                <div className="text-sm text-slate-500">3 days ago</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}