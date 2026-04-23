const STORAGE_KEY = "mamik-notifications-enabled";
const NOTIFIED_KEY = "mamik-notified-ids";
const REMINDER_WINDOWS_MINUTES = [60 * 24, 60, 0];

export type NotifPermission = "default" | "granted" | "denied" | "unsupported";

export function getPermission(): NotifPermission {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission as NotifPermission;
}

export function isEnabled(): boolean {
  if (getPermission() !== "granted") return false;
  return localStorage.getItem(STORAGE_KEY) === "1";
}

export function setEnabled(enabled: boolean) {
  localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
}

export async function requestPermission(): Promise<NotifPermission> {
  if (!("Notification" in window)) return "unsupported";
  const result = await Notification.requestPermission();
  return result as NotifPermission;
}

function getNotified(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(NOTIFIED_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function markNotified(key: string) {
  const map = getNotified();
  map[key] = true;
  localStorage.setItem(NOTIFIED_KEY, JSON.stringify(map));
}

export interface ReminderItem {
  id: number;
  title: string;
  subject: string;
  type: string;
  dueDate: string;
  done: boolean;
}

export function checkAndFireReminders(items: ReminderItem[]) {
  if (!isEnabled()) return;
  const now = Date.now();
  const notified = getNotified();

  for (const item of items) {
    if (item.done) continue;
    const due = new Date(item.dueDate).getTime();
    const diffMin = Math.round((due - now) / 60000);

    for (const windowMin of REMINDER_WINDOWS_MINUTES) {
      const key = `${item.id}-${windowMin}`;
      if (notified[key]) continue;
      if (diffMin > windowMin - 5 && diffMin <= windowMin + 5) {
        try {
          const title =
            windowMin === 0
              ? `Maintenant : ${item.title}`
              : windowMin === 60
                ? `Dans 1 h : ${item.title}`
                : `Demain : ${item.title}`;
          new Notification(title, {
            body: `${item.subject} • ${item.type}`,
            icon: `${import.meta.env.BASE_URL}favicon.svg`,
            tag: `mamik-${key}`,
          });
          markNotified(key);
        } catch (err) {
          console.warn("Notification failed", err);
        }
      }
    }
  }
}
