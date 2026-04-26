import { Link, useLocation } from "wouter";
import {
  useGetDashboardStats,
  useCreateAnthropicConversation,
  useListUpcomingAgendaItems,
} from "@workspace/api-client-react";
import { Sparkles, BookOpen, Calendar, MessageCircle, ArrowRight, TrendingUp, GraduationCap, CheckCircle2, Zap } from "lucide-react";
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
    <div className="px-4 pt-8 pb-4 space-y-8">
      {/* Greeting Section */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">Bonjour 👋</p>
          <h1 className="text-3xl font-bold tracking-tight">
            Comment puis-je t'aider aujourd'hui ?
          </h1>
        </div>
        <Link
          href="/profil"
          data-testid="link-profile"
          className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground hover:shadow-md transition-all active:scale-95"
        >
          <GraduationCap className="w-6 h-6" />
        </Link>
      </div>

      {/* AI Chat Card */}
      <Card
        className="p-6 bg-gradient-to-br from-primary via-primary to-purple-600 text-primary-foreground border-0 cursor-pointer hover:shadow-lg transition-all active:scale-[0.98]"
        onClick={startNewChat}
        data-testid="card-new-chat"
      >
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm shrink-0">
            <Sparkles className="w-7 h-7" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold mb-2">
              Demande à Mamik
            </h2>
            <p className="text-sm text-primary-foreground/90 leading-relaxed">
              Pose une question, fais corriger un devoir ou explique-toi un concept.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 mt-2 shrink-0" />
        </div>
      </Card>

      {/* Action Cards Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Link href="/quiz" data-testid="link-quiz">
          <Card className="p-5 hover:shadow-md transition-all cursor-pointer h-full group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-950 dark:to-blue-900 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-base mb-1">Quiz IA</h3>
            <p className="text-sm text-muted-foreground">
              {stats?.quizzesTaken ?? 0} effectués
            </p>
          </Card>
        </Link>
        <Link href="/agenda" data-testid="link-agenda">
          <Card className="p-5 hover:shadow-md transition-all cursor-pointer h-full group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-100 to-pink-50 dark:from-pink-950 dark:to-pink-900 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Calendar className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            </div>
            <h3 className="font-semibold text-base mb-1">Agenda</h3>
            <p className="text-sm text-muted-foreground">
              {stats?.upcomingCount ?? 0} à venir
            </p>
          </Card>
        </Link>
        <Link href="/correction" data-testid="link-correction">
          <Card className="p-5 hover:shadow-md transition-all cursor-pointer h-full group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-100 to-green-50 dark:from-green-950 dark:to-green-900 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="font-semibold text-base mb-1">Corriger</h3>
            <p className="text-sm text-muted-foreground">
              Envoie tes exercices
            </p>
          </Card>
        </Link>
        <Link href="/historique" data-testid="link-history">
          <Card className="p-5 hover:shadow-md transition-all cursor-pointer h-full group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-purple-50 dark:from-purple-950 dark:to-purple-900 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <MessageCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="font-semibold text-base mb-1">Discuter</h3>
            <p className="text-sm text-muted-foreground">
              {stats?.conversationsCount ?? 0} échanges
            </p>
          </Card>
        </Link>
      </div>

      {/* Progress Section */}
      {stats && stats.quizzesTaken > 0 && (
        <Card className="p-6 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border-emerald-200 dark:border-emerald-800">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center shrink-0">
              <TrendingUp className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-muted-foreground mb-1">Moyenne aux quiz</p>
              <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                {stats.averageScore}%
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Excellent travail ! Continue comme ça 🚀
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Upcoming Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            À venir cette semaine
          </h2>
          <Link
            href="/agenda"
            className="text-sm text-primary font-medium hover:underline"
            data-testid="link-see-all"
          >
            Tout voir
          </Link>
        </div>

        {!upcoming || upcoming.length === 0 ? (
          <Card className="p-8 text-center">
            <Calendar className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-base font-medium text-muted-foreground mb-3">Aucun élément à venir.</p>
            <Button
              onClick={() => navigate("/agenda")}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-add-agenda"
            >
              Ajouter une échéance
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {upcoming.slice(0, 4).map((item) => (
              <Card
                key={item.id}
                className="p-4 flex items-center gap-4 hover:shadow-md transition-all cursor-pointer group"
                onClick={() => navigate("/agenda")}
                data-testid={`card-upcoming-${item.id}`}
              >
                <div className={cn("w-14 h-14 rounded-2xl flex flex-col items-center justify-center text-xs font-bold shrink-0 group-hover:scale-105 transition-transform", subjectColor(item.subject))}>
                  <span className="text-lg leading-none">
                    {format(new Date(item.dueDate), "dd", { locale: fr })}
                  </span>
                  <span className="text-[9px] uppercase mt-1 font-semibold">
                    {format(new Date(item.dueDate), "MMM", { locale: fr })}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-base truncate">{item.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground truncate">
                      {item.subject}
                    </span>
                    <span className={cn("text-[10px] font-semibold px-2.5 py-1 rounded-full", TYPE_COLORS[item.type])}>
                      {item.type}
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
