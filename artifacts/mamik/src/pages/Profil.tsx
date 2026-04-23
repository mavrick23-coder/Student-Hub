import { useGetDashboardStats } from "@workspace/api-client-react";
import { GraduationCap, Trophy, BookOpen, MessageCircle, Calendar, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/PageHeader";
import { NotificationToggle } from "@/components/NotificationToggle";

export function Profil() {
  const { data: stats } = useGetDashboardStats();

  const items = [
    {
      icon: MessageCircle,
      label: "Discussions",
      value: stats?.conversationsCount ?? 0,
      color: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    },
    {
      icon: BookOpen,
      label: "Quiz effectués",
      value: stats?.quizzesTaken ?? 0,
      color: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
    },
    {
      icon: Trophy,
      label: "Score moyen",
      value: stats ? `${stats.averageScore}%` : "—",
      color: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      icon: Calendar,
      label: "Échéances à venir",
      value: stats?.upcomingCount ?? 0,
      color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    },
  ];

  return (
    <div>
      <PageHeader title="Profil" subtitle="Tes statistiques d'apprentissage" back="/" />

      <div className="px-4 py-4 space-y-5">
        <Card className="p-6 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center mx-auto mb-3 text-primary-foreground">
            <GraduationCap className="w-10 h-10" />
          </div>
          <h2
            className="text-xl font-bold"
            style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
          >
            Étudiant Mamik
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Apprends mieux, chaque jour, avec ton assistant IA.
          </p>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className="p-4" data-testid={`stat-${item.label}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-bold" style={{ fontFamily: "Outfit, var(--app-font-sans)" }}>
                  {item.value}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.label}</p>
              </Card>
            );
          })}
        </div>

        <Card className="p-5">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3
                className="font-bold text-sm"
                style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
              >
                Notifications
              </h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Reçois des rappels la veille, 1 h avant et au moment de chaque échéance.
              </p>
            </div>
          </div>
          <NotificationToggle />
        </Card>

        <Card className="p-5 bg-gradient-to-br from-accent to-accent/40 border-card-border">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <h3
                className="font-bold text-sm"
                style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
              >
                Astuce du jour
              </h3>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                Demande à Mamik d'expliquer un concept à ta façon, puis génère un quiz sur le même sujet pour vérifier ta compréhension.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4 text-center">
          <p className="text-xs text-muted-foreground">
            Mamik AI — version 1.0
          </p>
        </Card>
      </div>
    </div>
  );
}
