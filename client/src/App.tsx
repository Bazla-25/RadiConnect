import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Queue from "@/pages/queue";
import AIHelper from "@/pages/ai-helper";
import Messaging from "@/pages/messaging";
import Results from "@/pages/results";
import NotFound from "@/pages/not-found";

function Router() {
  const [user, setUser] = useState<any>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (userData: any) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setLocation('/dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setLocation('/');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Switch>
      <Route path="/" component={() => <Dashboard user={user} onLogout={handleLogout} />} />
      <Route path="/dashboard" component={() => <Dashboard user={user} onLogout={handleLogout} />} />
      <Route path="/queue" component={() => <Queue user={user} onLogout={handleLogout} />} />
      <Route path="/ai-helper" component={() => <AIHelper user={user} onLogout={handleLogout} />} />
      <Route path="/messaging" component={() => <Messaging user={user} onLogout={handleLogout} />} />
      <Route path="/results" component={() => <Results user={user} onLogout={handleLogout} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
