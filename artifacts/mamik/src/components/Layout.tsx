import { Link, useLocation } from "wouter";
import { Home, MessageCircle, ScanLine, BookOpen, Calendar, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const navItems = [
  { path: "/", label: "Accueil", icon: Home },
  { path: "/historique", label: "Discuter", icon: MessageCircle },
  { path: "/correction", label: "Corriger", icon: ScanLine },
  { path: "/quiz", label: "Quiz", icon: BookOpen },
  { path: "/agenda", label: "Agenda", icon: Calendar },
];

const HIDE_NAV_ROUTES = ["/welcome", "/login", "/signup"];

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const hideNav = HIDE_NAV_ROUTES.some((p) => location === p || location.startsWith(p + "/"));

  if (hideNav) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 pb-24 max-w-2xl w-full mx-auto">{children}</main>
      <nav
        className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-md border-t border-card-border z-50 shadow-lg"
        data-testid="bottom-nav"
      >
        <div className="max-w-2xl mx-auto flex items-center justify-around px-2 py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === "/"
                ? location === "/"
                : location.startsWith(item.path);
            return (
              <Link
                key={item.path}
                href={item.path}
                data-testid={`nav-link-${item.label.toLowerCase()}`}
                className={cn(
                  "flex flex-col items-center gap-1.5 px-4 py-2.5 rounded-2xl transition-all min-w-[70px] font-medium",
                  isActive
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50 active:scale-95",
                )}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                <span className={cn("text-xs", isActive ? "font-semibold" : "font-medium")}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
