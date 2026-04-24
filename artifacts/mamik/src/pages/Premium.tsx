import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/lib/auth";
import { Check, Loader2, Sparkles, Crown, Infinity as InfinityIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function Premium() {
  const { user, upgrade, downgrade } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [loading, setLoading] = useState(false);

  const isPremium = user?.plan === "premium";

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      await upgrade();
      toast({
        title: "Bienvenue dans Premium !",
        description:
          "Le paiement réel sera bientôt disponible. Pour l'instant, profite de toutes les fonctionnalités gratuitement.",
      });
      navigate("/");
    } catch {
      toast({ title: "Erreur", description: "Impossible de mettre à niveau.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDowngrade = async () => {
    setLoading(true);
    try {
      await downgrade();
      toast({ title: "Plan modifié", description: "Tu es revenu au plan gratuit." });
    } catch {
      toast({ title: "Erreur", description: "Impossible de modifier le plan.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-24">
      <PageHeader title="Mamik Premium" back="/profil" />

      <div className="px-4 pt-2 space-y-6 max-w-md mx-auto">
        <div className="rounded-3xl bg-gradient-to-br from-primary via-purple-600 to-purple-800 p-6 text-primary-foreground space-y-3 shadow-lg shadow-primary/30">
          <div className="flex items-center gap-2">
            <Crown className="w-6 h-6" />
            <span className="text-sm font-semibold uppercase tracking-wide opacity-90">
              Premium
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span
                className="text-5xl font-extrabold"
                style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
              >
                4,99 €
              </span>
              <span className="text-base opacity-80">/mois</span>
            </div>
            <p className="text-sm opacity-90 mt-1">Étudie sans aucune limite.</p>
          </div>
        </div>

        <div className="space-y-3 bg-card rounded-2xl border border-card-border p-5">
          <h3 className="font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            Ce que tu obtiens
          </h3>
          <ul className="space-y-2.5">
            <Bullet>Messages IA <strong>illimités</strong> chaque jour</Bullet>
            <Bullet>Quiz <strong>illimités</strong>, jusqu'à 15 questions</Bullet>
            <Bullet>Corrections d'exercices sans limite</Bullet>
            <Bullet>Photos, fichiers et liens dans le chat</Bullet>
            <Bullet>Support prioritaire</Bullet>
          </ul>
        </div>

        <div className="space-y-3 bg-card rounded-2xl border border-card-border p-5">
          <h3 className="font-semibold">Plan gratuit (actuel par défaut)</h3>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              10 messages IA par jour
            </li>
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              2 quiz par jour, 5 questions max
            </li>
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              Corrections et agenda inclus
            </li>
          </ul>
        </div>

        {isPremium ? (
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-primary/10 text-primary font-semibold">
              <InfinityIcon className="w-5 h-5" />
              Tu es Premium
            </div>
            <Button
              variant="ghost"
              onClick={handleDowngrade}
              disabled={loading}
              className="w-full"
              data-testid="button-downgrade"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Revenir au plan gratuit"}
            </Button>
          </div>
        ) : (
          <Button
            onClick={handleUpgrade}
            disabled={loading}
            className="w-full h-14 rounded-2xl text-base font-semibold"
            data-testid="button-upgrade"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Crown className="w-5 h-5 mr-2" />
                Passer à Premium
              </>
            )}
          </Button>
        )}

        <p className="text-xs text-center text-muted-foreground">
          Le paiement par carte sera bientôt disponible. Pour l'instant, l'activation est immédiate.
        </p>
      </div>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2 text-sm">
      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
      <span>{children}</span>
    </li>
  );
}
