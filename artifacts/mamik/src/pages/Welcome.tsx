import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { Sparkles, BookOpen, ScanLine, MessageCircle, Check, Crown, Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";

export function Welcome() {
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background via-background to-purple-50 dark:to-purple-950/30">
      <div className="flex justify-end p-4">
        <button
          onClick={toggle}
          className="w-10 h-10 rounded-full bg-card border border-card-border hover-elevate active-elevate-2 flex items-center justify-center"
          aria-label="Changer de thème"
          data-testid="button-theme-toggle"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center px-6 pb-10 max-w-md mx-auto w-full">
        <div className="flex flex-col items-center text-center space-y-5">
          <Logo size={88} className="shadow-lg shadow-primary/20" />
          <div className="space-y-2">
            <h1
              className="text-4xl font-extrabold tracking-tight"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
              data-testid="welcome-title"
            >
              Mamik AI
            </h1>
            <p className="text-base text-muted-foreground">
              Ton assistant scolaire intelligent
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full pt-2">
            <Feature icon={MessageCircle} label="Discuter avec l'IA" />
            <Feature icon={ScanLine} label="Corriger un exercice" />
            <Feature icon={BookOpen} label="S'entraîner avec des quiz" />
            <Feature icon={Sparkles} label="Suivre ton agenda" />
          </div>
        </div>

        <div className="w-full pt-8 space-y-3">
          <h2
            className="text-lg font-bold text-center"
            style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
          >
            Choisis ton plan
          </h2>

          <PlanCard
            tone="free"
            title="Gratuit"
            price="$0"
            tagline="Pour commencer"
            features={[
              "10 messages IA par jour",
              "2 quiz par jour, 5 questions max",
              "Corrections d'exercices",
              "Agenda et rappels",
            ]}
          />

          <PlanCard
            tone="premium"
            title="Premium"
            price="$4.99"
            tagline="Sans aucune limite"
            features={[
              "Messages IA illimités",
              "Quiz illimités, jusqu'à 15 questions",
              "Photos, fichiers et liens dans le chat",
              "Support prioritaire",
            ]}
            highlight
          />
        </div>

        <div className="w-full pt-6 space-y-3">
          <Link href="/signup">
            <Button className="w-full h-12 rounded-2xl text-base" data-testid="button-signup">
              Créer un compte
            </Button>
          </Link>
          <Link href="/login">
            <Button
              variant="outline"
              className="w-full h-12 rounded-2xl text-base"
              data-testid="button-login"
            >
              J'ai déjà un compte
            </Button>
          </Link>
          <p className="text-xs text-center text-muted-foreground pt-1">
            Tu commences en gratuit. Tu peux passer à Premium quand tu veux.
          </p>
        </div>
      </div>
    </div>
  );
}

function Feature({ icon: Icon, label }: { icon: typeof Sparkles; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-card border border-card-border">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-primary-foreground">
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-xs font-medium text-center leading-tight">{label}</span>
    </div>
  );
}

function PlanCard({
  tone,
  title,
  price,
  tagline,
  features,
  highlight,
}: {
  tone: "free" | "premium";
  title: string;
  price: string;
  tagline: string;
  features: string[];
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "rounded-2xl p-5 bg-gradient-to-br from-primary via-purple-600 to-purple-800 text-primary-foreground shadow-lg shadow-primary/20"
          : "rounded-2xl p-5 bg-card border border-card-border"
      }
      data-testid={`plan-card-${tone}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {tone === "premium" ? (
            <Crown className={highlight ? "w-4 h-4" : "w-4 h-4 text-primary"} />
          ) : (
            <Sparkles className="w-4 h-4 text-primary" />
          )}
          <span className="text-sm font-semibold uppercase tracking-wide">{title}</span>
        </div>
        <div className="text-right">
          <span
            className="text-2xl font-extrabold"
            style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
          >
            {price}
          </span>
          {tone === "premium" && <span className="text-xs opacity-80"> /mois</span>}
        </div>
      </div>
      <p className={highlight ? "text-xs opacity-90 mb-3" : "text-xs text-muted-foreground mb-3"}>
        {tagline}
      </p>
      <ul className="space-y-1.5">
        {features.map((f) => (
          <li key={f} className="flex gap-2 text-xs">
            <Check
              className={
                highlight
                  ? "w-3.5 h-3.5 shrink-0 mt-0.5"
                  : "w-3.5 h-3.5 text-primary shrink-0 mt-0.5"
              }
            />
            <span>{f}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
