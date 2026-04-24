import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { Sparkles, BookOpen, ScanLine, MessageCircle } from "lucide-react";

export function Welcome() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background via-background to-purple-50 dark:to-purple-950/30">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 max-w-md mx-auto w-full">
        <div className="flex flex-col items-center text-center space-y-6">
          <Logo size={96} className="shadow-lg shadow-primary/20" />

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

          <div className="grid grid-cols-2 gap-3 w-full pt-4">
            <Feature icon={MessageCircle} label="Discuter avec l'IA" />
            <Feature icon={ScanLine} label="Corriger un exercice" />
            <Feature icon={BookOpen} label="S'entraîner avec des quiz" />
            <Feature icon={Sparkles} label="Suivre ton agenda" />
          </div>
        </div>
      </div>

      <div className="px-6 pb-10 max-w-md mx-auto w-full space-y-3">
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
        <p className="text-xs text-center text-muted-foreground pt-2">
          En continuant, tu acceptes nos conditions d'utilisation.
        </p>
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
