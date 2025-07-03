import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Dashboard from "@/pages/dashboard";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import NGODashboard from "@/pages/ngo-dashboard";
import VolunteerDashboard from "@/pages/volunteer-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import NotFound from "@/pages/not-found";

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!user ? (
        <>
          <Route path="/login" component={Login} />
          <Route path="/signup" component={Signup} />
          <Route path="/" component={Login} />
        </>
      ) : (
        <>
          <Route path="/ngo-dashboard" component={NGODashboard} />
          <Route path="/volunteer-dashboard" component={VolunteerDashboard} />
          <Route path="/admin-dashboard" component={AdminDashboard} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/" component={() => {
            // Redirect to appropriate dashboard based on role
            switch (user.role) {
              case "ngo":
                return <NGODashboard />;
              case "volunteer":
                return <VolunteerDashboard />;
              case "admin":
                return <AdminDashboard />;
              default:
                return <Dashboard />;
            }
          }} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
