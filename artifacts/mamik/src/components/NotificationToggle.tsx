import { useEffect, useState } from "react";
import { Bell, BellOff, BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getPermission,
  isEnabled,
  requestPermission,
  setEnabled,
  type NotifPermission,
} from "@/lib/notifications";

export function NotificationToggle({ compact = false }: { compact?: boolean }) {
  const [perm, setPerm] = useState<NotifPermission>("default");
  const [enabled, setEnabledState] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPerm(getPermission());
    setEnabledState(isEnabled());
  }, []);

  const handleToggle = async () => {
    setBusy(true);
    try {
      let p = perm;
      if (p === "default") {
        p = await requestPermission();
        setPerm(p);
      }
      if (p === "granted") {
        const next = !enabled;
        setEnabled(next);
        setEnabledState(next);
        if (next) {
          new Notification("Mamik AI", {
            body: "Notifications activées. Tu recevras tes rappels d'agenda.",
            icon: `${import.meta.env.BASE_URL}favicon.svg`,
          });
        }
      }
    } finally {
      setBusy(false);
    }
  };

  if (perm === "unsupported") {
    return null;
  }

  if (compact) {
    const Icon = enabled ? BellRing : Bell;
    return (
      <Button
        size="icon"
        variant="ghost"
        onClick={handleToggle}
        disabled={busy}
        title={enabled ? "Notifications activées" : "Activer les notifications"}
        className={enabled ? "rounded-full text-primary" : "rounded-full text-muted-foreground"}
        data-testid="button-notif-toggle"
      >
        <Icon className="w-5 h-5" />
      </Button>
    );
  }

  const Icon = perm === "denied" ? BellOff : enabled ? BellRing : Bell;
  return (
    <Button
      onClick={handleToggle}
      disabled={busy || perm === "denied"}
      variant={enabled ? "default" : "outline"}
      className="w-full"
      data-testid="button-notif-toggle"
    >
      <Icon className="w-4 h-4 mr-2" />
      {perm === "denied"
        ? "Notifications bloquées dans le navigateur"
        : enabled
          ? "Rappels activés"
          : "Activer les rappels"}
    </Button>
  );
}
