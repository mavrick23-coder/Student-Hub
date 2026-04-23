import { Link, useLocation } from "wouter";
import {
  useGetDashboardStats,
  useCreateAnthropicConversation,
  useListUpcomingAgendaItems,
} from "@workspace/api-client-react";
import { Sparkles, BookOpen, Calendar, MessageCircle, ArrowRight, TrendingUp, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TYPE_COLORS, subjectColor } from "@/lib/subjects";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export function Home() {
  const [, navigate] = useLocation();
  const { data: stats } = useGetDashboardStats();
  const { data: upcoming } = useListUpcomingAgendaItems();
  const createConv = useCreateAnthropicConversation({
    mutation: {
      onSuccess: (conv) => navigate(`/chat/${conv.id}`),
    },
  });

  const startNewChat = () => {
    createConv.mutate({ data: { title: "Nouvelle discussion" } });
  };

  return (
    <div className="px-4 pt-6 pb-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Bonjour</p>
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            data-testid="text-greeting"
          >
            Prêt à apprendre ?
          </h1>
        </div>
        <Link
          href="/profil"
          data-testid="link-profile"
          className="w-11 h-11 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground hover-elevate active-elevate-2"
        >
          <GraduationCap className="w-6 h-6" />
        </Link>
      </div>

      <Card
        className="p-5 bg-gradient-to-br from-primary via-primary to-purple-600 text-primary-foreground border-0 cursor-pointer hover-elevate active-elevate-2"
        onClick={startNewChat}
        data-testid="card-new-chat"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h2
              className="text-lg font-bold mb-1"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            >
              Demande à Mamik
            </h2>
            <p className="text-sm text-primary-foreground/85 leading-snug">
              Pose une question, fais corriger un devoir ou explique-toi un concept.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 mt-1 shrink-0" />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/quiz" data-testid="link-quiz">
          <Card className="p-4 hover-elevate active-elevate-2 cursor-pointer h-full">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center mb-3">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-semibold text-sm">Quiz IA</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {stats?.quizzesTaken ?? 0} effectués
            </p>
          </Card>
        </Link>
        <Link href="/agenda" data-testid="link-agenda">
          <Card className="p-4 hover-elevate active-elevate-2 cursor-pointer h-full">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center mb-3">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-semibold text-sm">Agenda</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {stats?.upcomingCount ?? 0} à venir
            </p>
          </Card>
        </Link>
      </div>

      {stats && stats.quizzesTaken > 0 && (
        <Card className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">Moyenne aux quiz</p>
            <p
              className="text-2xl font-bold"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
              data-testid="text-average"
            >
              {stats.averageScore}%
            </p>
          </div>
        </Card>
      )}

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2
            className="text-lg font-bold tracking-tight"
            style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
          >
            À venir cette semaine
          </h2>
          <Link
            href="/agenda"
            className="text-sm text-primary font-medium"
            data-testid="link-see-all"
          >
            Tout voir
          </Link>
        </div>

        {!upcoming || upcoming.length === 0 ? (
          <Card className="p-6 text-center">
            <Calendar className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Aucun élément à venir.</p>
            <Button
              variant="link"
              onClick={() => navigate("/agenda")}
              className="mt-1 text-primary"
              data-testid="button-add-agenda"
            >
              Ajouter une échéance
            </Button>
          </Card>
        ) : (
          <div className="space-y-2">
            {upcoming.slice(0, 4).map((item) => (
              <Card
                key={item.id}
                className="p-3 flex items-center gap-3 hover-elevate cursor-pointer"
                onClick={() => navigate("/agenda")}
                data-testid={`card-upcoming-${item.id}`}
              >
                <div className={cn("w-12 h-12 rounded-xl flex flex-col items-center justify-center text-xs font-semibold shrink-0", subjectColor(item.subject))}>
                  <span className="text-base leading-none">
                    {format(new Date(item.dueDate), "dd", { locale: fr })}
                  </span>
                  <span className="text-[10px] uppercase mt-0.5">
                    {format(new Date(item.dueDate), "MMM", { locale: fr })}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{item.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground truncate">
                      {item.subject}
                    </span>
                    <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full", TYPE_COLORS[item.type])}>
                      {item.type}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {stats && stats.conversationsCount > 0 && (
        <Link href="/historique" data-testid="link-history">
          <Card className="p-4 flex items-center gap-3 hover-elevate cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm">Mes discussions</p>
              <p className="text-xs text-muted-foreground">
                {stats.conversationsCount} échange{stats.conversationsCount > 1 ? "s" : ""} avec Mamik
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground" />
          </Card>
        </Link>
      )}
    </div>
  );
}
