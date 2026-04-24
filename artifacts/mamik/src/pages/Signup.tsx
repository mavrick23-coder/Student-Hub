import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth";
import { Loader2, ArrowLeft } from "lucide-react";

export function Signup() {
  const { signup } = useAuth();
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    setLoading(true);
    try {
      await signup(email, password, name);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="p-4">
        <Link href="/welcome">
          <button
            className="w-10 h-10 rounded-full hover-elevate active-elevate-2 flex items-center justify-center"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </Link>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-6 max-w-md mx-auto w-full">
        <Logo size={64} />
        <h1
          className="mt-6 text-2xl font-bold"
          style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
        >
          Créer ton compte
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Commence gratuitement, passe à Premium quand tu veux
        </p>

        <form onSubmit={onSubmit} className="w-full mt-8 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Prénom</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-12 rounded-xl"
              data-testid="input-name"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 rounded-xl"
              data-testid="input-email"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Mot de passe</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="h-12 rounded-xl"
              data-testid="input-password"
            />
            <p className="text-xs text-muted-foreground">Au moins 6 caractères.</p>
          </div>

          {error && (
            <div
              className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg"
              data-testid="signup-error"
            >
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-2xl"
            data-testid="button-submit-signup"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Créer mon compte"}
          </Button>
        </form>

        <p className="text-sm text-muted-foreground mt-6">
          Tu as déjà un compte ?{" "}
          <Link href="/login">
            <a className="text-primary font-semibold hover:underline">Connecte-toi</a>
          </Link>
        </p>
      </div>
    </div>
  );
}
