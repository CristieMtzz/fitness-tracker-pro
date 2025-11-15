import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, Redirect } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import ClientDashboard from "./pages/ClientDashboard";
import RoutinePage from "./pages/RoutinePage";
import WorkoutLogger from "./pages/WorkoutLogger";
import ProgressPage from "./pages/ProgressPage";
import TrainerDashboard from "./pages/TrainerDashboard";
import ClientDetails from "./pages/ClientDetails";
import CreateRoutinePage from "@/pages/CreateRoutinePage";
import TrainerRoutines from "@/pages/TrainerRoutines";
import EditRoutinePage from "@/pages/EditRoutinePage";
import ExercisesLibrary from "@/pages/ExercisesLibrary";
import DemoPage from "./pages/DemoPage";
import InviteClients from "./pages/InviteClients";
import AcceptInvite from "./pages/AcceptInvite";
import AdvancedDashboard from "./pages/AdvancedDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import { useAuth } from "./_core/hooks/useAuth";
import { Loader2 } from "lucide-react";

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/" />;
  }

  return <Component {...rest} />;
}

function Router() {
  const { isAuthenticated, loading, user } = useAuth();
  const isTrainer = user?.role === 'admin' || user?.role === 'trainer';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {/* Public auth routes */}
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      
      <Route path="/">
        {isAuthenticated ? (
          isTrainer ? (
            <Redirect to="/trainer/dashboard" />
          ) : (
            <Redirect to="/dashboard" />
          )
        ) : (
          <Home />
        )}
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute component={ClientDashboard} />
      </Route>
      <Route path="/routine">
        <ProtectedRoute component={RoutinePage} />
      </Route>
      <Route path="/workout/new">
        <ProtectedRoute component={WorkoutLogger} />
      </Route>
      <Route path="/progress">
        <ProtectedRoute component={ProgressPage} />
      </Route>
      <Route path="/analytics">
        <ProtectedRoute component={AdvancedDashboard} />
      </Route>
      <Route path="/trainer/dashboard">
        <ProtectedRoute component={TrainerDashboard} />
      </Route>
      <Route path="/trainer/clients/:id">
        <ProtectedRoute component={ClientDetails} />
      </Route>
      <Route path="/trainer/routines">
        <ProtectedRoute component={TrainerRoutines} />
      </Route>
      <Route path="/trainer/routines/new">
        <ProtectedRoute component={CreateRoutinePage} />
      </Route>
      <Route path="/trainer/routines/:id/edit">
        <ProtectedRoute component={EditRoutinePage} />
      </Route>
      <Route path="/trainer/exercises">
        <ProtectedRoute component={ExercisesLibrary} />
      </Route>
      <Route path="/demo">
        <DemoPage />
      </Route>
      <Route path="/trainer/invite">
        <ProtectedRoute component={InviteClients} />
      </Route>
      <Route path="/invite/:code">
        <AcceptInvite />
      </Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

