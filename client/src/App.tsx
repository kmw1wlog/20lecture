import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import CourseDetail from "@/pages/CourseDetail";
import MyLearning from "@/pages/MyLearning";
import CreatorDashboard from "@/pages/CreatorDashboard";
import VideoEditor from "@/pages/VideoEditor";
import AccountSettings from "@/pages/AccountSettings";
import CourseManage from "@/pages/CourseManage";
import Community from "@/pages/Community";
import Teams from "@/pages/Teams";
import Profile from "@/pages/Profile";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/home" component={Home} />
      <Route path="/community" component={Community} />
      <Route path="/teams" component={Teams} />
      <Route path="/profile" component={Profile} />
      <Route path="/course/:id" component={CourseDetail} />
      <Route path="/my-learning" component={MyLearning} />
      <Route path="/creator" component={CreatorDashboard} />
      <Route path="/creator/courses/:id/manage" component={CourseManage} />
      <Route path="/editor" component={VideoEditor} />
      <Route path="/account" component={AccountSettings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <div className="min-h-screen bg-background">
            <Navbar />
            <Router />
          </div>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
