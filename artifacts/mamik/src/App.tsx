import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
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
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
