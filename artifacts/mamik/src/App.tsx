import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/Layout";
import { Home } from "@/pages/Home";
import { Chat } from "@/pages/Chat";
import { Historique } from "@/pages/Historique";
import { QuizList } from "@/pages/Quiz";
import { QuizPlay } from "@/pages/QuizPlay";
import { Agenda } from "@/pages/Agenda";
import { Profil } from "@/pages/Profil";
import { Correction } from "@/pages/Correction";
import { CorrectionDetail } from "@/pages/CorrectionDetail";
import { Welcome } from "@/pages/Welcome";
import { Login } from "@/pages/Login";
import { Signup } from "@/pages/Signup";
import { Premium } from "@/pages/Premium";
import { queryClient } from "@/lib/queryClient";
import {
  listAgendaItems,
  getListAgendaItemsQueryKey,
} from "@workspace/api-client-react";
import { checkAndFireReminders } from "@/lib/notifications";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ThemeProvider } from "@/lib/theme";
import { Loader2 } from "lucide-react";

function ReminderRunner() {
  const qc = useQueryClient();
  const { user } = useAuth();
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const run = async () => {
      try {
        const items = await qc.fetchQuery({
          queryKey: getListAgendaItemsQueryKey(),
          queryFn: () => listAgendaItems(),
          staleTime: 60_000,
        });
        if (!cancelled && Array.isArray(items)) {
          checkAndFireReminders(items);
        }
      } catch {
        // ignore
      }
    };
    run();
    const interval = setInterval(run, 5 * 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [qc, user]);
  return null;
}

const PUBLIC_ROUTES = ["/welcome", "/login", "/signup"];

function ProtectedRoutes() {
  const { user, loading } = useAuth();
  const [location] = useLocation();
  const isPublic = PUBLIC_ROUTES.includes(location);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!user && !isPublic) {
    return <Redirect to="/welcome" />;
  }

  if (user && isPublic) {
    return <Redirect to="/" />;
  }

  return (
    <Layout>
      <Switch>
        <Route path="/welcome" component={Welcome} />
        <Route path="/login" component={Login} />
        <Route path="/signup" component={Signup} />
        <Route path="/" component={Home} />
        <Route path="/chat/:id" component={Chat} />
        <Route path="/historique" component={Historique} />
        <Route path="/quiz" component={QuizList} />
        <Route path="/quiz/:id" component={QuizPlay} />
        <Route path="/agenda" component={Agenda} />
        <Route path="/correction" component={Correction} />
        <Route path="/correction/:id" component={CorrectionDetail} />
        <Route path="/profil" component={Profil} />
        <Route path="/premium" component={Premium} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AuthProvider>
              <ReminderRunner />
              <ProtectedRoutes />
            </AuthProvider>
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
