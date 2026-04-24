import { Link } from "wouter";
import { useGetDashboardStats } from "@workspace/api-client-react";
import {
  GraduationCap,
  Trophy,
  BookOpen,
  MessageCircle,
  Calendar,
  Sparkles,
  Crown,
  LogOut,
  ChevronRight,
  Moon,
  Sun,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/PageHeader";
import { NotificationToggle } from "@/components/NotificationToggle";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

export function Profil() {
  const { data: stats } = useGetDashboardStats();
  const { user, logout, refresh } = useAuth();
  const { theme, toggle } = useTheme();

  const isPremium = user?.plan === "premium";
  const usage = user?.usage;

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
            data-testid="profil-name"
          >
            {user?.name ?? "Étudiant Mamik"}
          </h2>
          {user?.email && (
            <p className="text-xs text-muted-foreground mt-1">{user.email}</p>
          )}
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent text-xs font-semibold">
            {isPremium ? (
              <>
                <Crown className="w-3.5 h-3.5 text-primary" />
                <span>Plan Premium</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span>Plan gratuit</span>
              </>
            )}
          </div>
        </Card>

        <Link href="/premium">
          <Card
            className="p-4 hover-elevate active-elevate-2 cursor-pointer bg-gradient-to-br from-primary/10 via-card to-card border-primary/20"
            data-testid="card-premium"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-primary-foreground shrink-0">
                <Crown className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3
                  className="font-bold text-sm"
                  style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
                >
                  {isPremium ? "Gérer mon abonnement" : "Passer à Premium"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isPremium
                    ? "Tu profites de tout sans limite."
                    : "$4.99/mois — chat et quiz illimités"}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
            </div>
          </Card>
        </Link>

        {!isPremium && usage && (
          <Card className="p-5 space-y-4">
            <h3
              className="font-bold text-sm"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            >
              Utilisation aujourd'hui
            </h3>
            <UsageBar
              label="Messages IA"
              used={usage.messagesToday}
              max={usage.maxMessages ?? 0}
            />
            <UsageBar
              label="Quiz"
              used={usage.quizzesToday}
              max={usage.maxQuizzes ?? 0}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => refresh()}
              className="w-full"
              data-testid="button-refresh-usage"
            >
              Actualiser
            </Button>
          </Card>
        )}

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

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0">
              {theme === "dark" ? (
                <Moon className="w-5 h-5 text-primary" />
              ) : (
                <Sun className="w-5 h-5 text-primary" />
              )}
            </div>
            <div className="flex-1">
              <h3
                className="font-bold text-sm"
                style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
              >
                Mode nuit
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                {theme === "dark"
                  ? "Activé — confort pour les yeux le soir."
                  : "Activé sur demande, pour le soir ou les écrans trop lumineux."}
              </p>
            </div>
            <Switch
              checked={theme === "dark"}
              onCheckedChange={toggle}
              data-testid="switch-dark-mode"
            />
          </div>
        </Card>

        <Button
          variant="outline"
          onClick={() => logout()}
          className="w-full"
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Se déconnecter
        </Button>

        <Card className="p-4 text-center">
          <p className="text-xs text-muted-foreground">Mamik AI — version 1.0</p>
        </Card>
      </div>
    </div>
  );
}

function UsageBar({ label, used, max }: { label: string; used: number; max: number }) {
  const pct = max > 0 ? Math.min(100, (used / max) * 100) : 0;
  const reached = max > 0 && used >= max;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className={reached ? "text-destructive font-semibold" : "text-muted-foreground"}>
          {used} / {max}
        </span>
      </div>
      <Progress value={pct} className="h-2" />
    </div>
  );
}
