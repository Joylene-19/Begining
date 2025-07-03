import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, Building2, Settings, BarChart3, AlertTriangle, LogOut } from "lucide-react";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                <Shield className="text-white" size={16} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Admin Dashboard</h1>
                <p className="text-sm text-slate-600">Welcome back, {user?.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="bg-purple-100 text-purple-800">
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">User Management</h3>
                  <p className="text-sm text-slate-600">Manage platform users</p>
                </div>
                <Button className="bg-purple-500 hover:bg-purple-600">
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
                  <h3 className="text-lg font-semibold text-slate-900">NGO Verification</h3>
                  <p className="text-sm text-slate-600">Review NGO applications</p>
                </div>
                <Button variant="outline">
                  <Building2 size={16} className="mr-2" />
                  Review
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Analytics</h3>
                  <p className="text-sm text-slate-600">Platform analytics</p>
                </div>
                <Button variant="outline">
                  <BarChart3 size={16} className="mr-2" />
                  View
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">System Settings</h3>
                  <p className="text-sm text-slate-600">Configure platform</p>
                </div>
                <Button variant="outline">
                  <Settings size={16} className="mr-2" />
                  Configure
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Platform Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">1,247</div>
                <div className="text-sm text-slate-600">Total Users</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">89</div>
                <div className="text-sm text-slate-600">Verified NGOs</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">1,158</div>
                <div className="text-sm text-slate-600">Active Volunteers</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600">342</div>
                <div className="text-sm text-slate-600">Open Opportunities</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600">12</div>
                <div className="text-sm text-slate-600">Pending Reviews</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Alerts */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="mr-2 text-orange-500" size={20} />
              System Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <div>
                  <h4 className="font-medium text-orange-900">NGO Verification Required</h4>
                  <p className="text-sm text-orange-700">5 NGOs are waiting for verification review</p>
                </div>
                <Button size="sm" variant="outline" className="border-orange-300 text-orange-700 hover:bg-orange-100">
                  Review
                </Button>
              </div>
              <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div>
                  <h4 className="font-medium text-blue-900">System Maintenance</h4>
                  <p className="text-sm text-blue-700">Scheduled maintenance window: Tomorrow 2:00 AM - 4:00 AM</p>
                </div>
                <Button size="sm" variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-100">
                  Details
                </Button>
              </div>
              <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                <div>
                  <h4 className="font-medium text-green-900">Platform Growth</h4>
                  <p className="text-sm text-green-700">15% increase in volunteer registrations this month</p>
                </div>
                <Button size="sm" variant="outline" className="border-green-300 text-green-700 hover:bg-green-100">
                  View Report
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Platform Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-slate-900">New NGO Registration</h4>
                  <p className="text-sm text-slate-600">Green Future Foundation submitted verification documents</p>
                </div>
                <div className="text-sm text-slate-500">1 hour ago</div>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-slate-900">Bulk User Activity</h4>
                  <p className="text-sm text-slate-600">45 new volunteer registrations in the last 24 hours</p>
                </div>
                <div className="text-sm text-slate-500">6 hours ago</div>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-slate-900">System Update</h4>
                  <p className="text-sm text-slate-600">Security patches applied successfully</p>
                </div>
                <div className="text-sm text-slate-500">1 day ago</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}