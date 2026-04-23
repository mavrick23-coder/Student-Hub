import { Link, useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  back,
  right,
}: {
  title: string;
  subtitle?: string;
  back?: string;
  right?: ReactNode;
}) {
  const [, navigate] = useLocation();
  return (
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-md border-b border-card-border">
      <div className="px-4 py-4 flex items-center gap-3">
        {back !== undefined && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => (back ? navigate(back) : window.history.back())}
            data-testid="button-back"
            className="rounded-full -ml-2"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
        )}
        <div className="flex-1 min-w-0">
          <h1
            className="text-xl font-bold tracking-tight truncate"
            style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            data-testid="page-title"
          >
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground truncate">{subtitle}</p>
          )}
        </div>
        {right}
      </div>
    </header>
  );
}

export function _Unused() {
  return <Link href="/">x</Link>;
}
