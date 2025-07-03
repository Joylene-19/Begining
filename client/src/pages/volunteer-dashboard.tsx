import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Search, Clock, MapPin, LogOut } from "lucide-react";

export default function VolunteerDashboard() {
  const { user, logout } = useAuth();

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
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Find Opportunities</h3>
                  <p className="text-sm text-slate-600">Browse available volunteer work</p>
                </div>
                <Button className="bg-green-500 hover:bg-green-600">
                  <Search size={16} className="mr-2" />
                  Browse
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">My Applications</h3>
                  <p className="text-sm text-slate-600">Track your applications</p>
                </div>
                <Button variant="outline">
                  <Clock size={16} className="mr-2" />
                  View
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Nearby Events</h3>
                  <p className="text-sm text-slate-600">Events in your area</p>
                </div>
                <Button variant="outline">
                  <MapPin size={16} className="mr-2" />
                  Explore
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
                <div className="text-3xl font-bold text-green-600">24</div>
                <div className="text-sm text-slate-600">Hours Volunteered</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">6</div>
                <div className="text-sm text-slate-600">Completed Projects</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600">3</div>
                <div className="text-sm text-slate-600">Pending Applications</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">15</div>
                <div className="text-sm text-slate-600">Available Opportunities</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recommended Opportunities */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Recommended Opportunities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-slate-200 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-slate-900">Community Garden Project</h4>
                  <Badge variant="outline" className="bg-green-100 text-green-800">New</Badge>
                </div>
                <p className="text-sm text-slate-600 mb-3">Help maintain and expand our community garden. Perfect for nature lovers!</p>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-slate-500">Green Earth NGO</div>
                  <Button size="sm" className="bg-green-500 hover:bg-green-600">Apply</Button>
                </div>
              </div>
              <div className="p-4 border border-slate-200 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-slate-900">Food Bank Assistance</h4>
                  <Badge variant="outline" className="bg-blue-100 text-blue-800">Urgent</Badge>
                </div>
                <p className="text-sm text-slate-600 mb-3">Help sort and distribute food to families in need. Flexible hours available.</p>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-slate-500">Community Aid Foundation</div>
                  <Button size="sm" className="bg-green-500 hover:bg-green-600">Apply</Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* My Activities */}
        <Card>
          <CardHeader>
            <CardTitle>My Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-slate-900">Beach Cleanup - Completed</h4>
                  <p className="text-sm text-slate-600">Helped clean 2 miles of coastline with Ocean Care NGO</p>
                </div>
                <div className="text-sm text-slate-500">2 days ago</div>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-slate-900">Application Approved</h4>
                  <p className="text-sm text-slate-600">Your application for Library Reading Program was approved</p>
                </div>
                <div className="text-sm text-slate-500">1 week ago</div>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-slate-900">Applied for Tutoring Program</h4>
                  <p className="text-sm text-slate-600">Application submitted for Math Tutoring at Education First</p>
                </div>
                <div className="text-sm text-slate-500">2 weeks ago</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}