import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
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
import { queryClient } from "@/lib/queryClient";
import {
  listAgendaItems,
  getListAgendaItemsQueryKey,
} from "@workspace/api-client-react";
import { checkAndFireReminders } from "@/lib/notifications";

function ReminderRunner() {
  const qc = useQueryClient();
  useEffect(() => {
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
  }, [qc]);
  return null;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/chat/:id" component={Chat} />
        <Route path="/historique" component={Historique} />
        <Route path="/quiz" component={QuizList} />
        <Route path="/quiz/:id" component={QuizPlay} />
        <Route path="/agenda" component={Agenda} />
        <Route path="/correction" component={Correction} />
        <Route path="/correction/:id" component={CorrectionDetail} />
        <Route path="/profil" component={Profil} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <ReminderRunner />
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
