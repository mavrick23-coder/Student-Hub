import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { fr } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TYPE_COLORS, subjectColor } from "@/lib/subjects";

export interface CalendarItem {
  id: number;
  title: string;
  subject: string;
  type: string;
  dueDate: string;
  done: boolean;
  description?: string | null;
}

const TYPE_DOTS: Record<string, string> = {
  devoir: "bg-blue-500",
  examen: "bg-rose-500",
  cours: "bg-emerald-500",
  projet: "bg-amber-500",
};

export function AgendaCalendar({ items }: { items: CalendarItem[] }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<Date>(new Date());

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { locale: fr });
    const end = endOfWeek(endOfMonth(month), { locale: fr });
    return eachDayOfInterval({ start, end });
  }, [month]);

  const itemsByDay = useMemo(() => {
    const map = new Map<string, CalendarItem[]>();
    for (const item of items) {
      const key = format(new Date(item.dueDate), "yyyy-MM-dd");
      const arr = map.get(key) ?? [];
      arr.push(item);
      map.set(key, arr);
    }
    return map;
  }, [items]);

  const selectedKey = format(selected, "yyyy-MM-dd");
  const selectedItems = (itemsByDay.get(selectedKey) ?? []).sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
  );

  const weekdays = ["L", "M", "M", "J", "V", "S", "D"];

  return (
    <div className="space-y-4">
      <Card className="p-3">
        <div className="flex items-center justify-between mb-3">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setMonth((m) => subMonths(m, 1))}
            data-testid="button-prev-month"
            className="rounded-full"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h3
            className="text-base font-bold capitalize"
            style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            data-testid="text-month-label"
          >
            {format(month, "MMMM yyyy", { locale: fr })}
          </h3>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setMonth((m) => addMonths(m, 1))}
            data-testid="button-next-month"
            className="rounded-full"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-1">
          {weekdays.map((d, i) => (
            <div
              key={i}
              className="text-[10px] text-muted-foreground font-semibold text-center uppercase"
            >
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const inMonth = isSameMonth(day, month);
            const isSel = isSameDay(day, selected);
            const isTd = isToday(day);
            const dayItems = itemsByDay.get(format(day, "yyyy-MM-dd")) ?? [];
            const types = Array.from(new Set(dayItems.map((i) => i.type))).slice(0, 3);
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelected(day)}
                data-testid={`day-${format(day, "yyyy-MM-dd")}`}
                className={cn(
                  "aspect-square rounded-xl flex flex-col items-center justify-center gap-1 text-sm transition-all hover-elevate active-elevate-2",
                  !inMonth && "text-muted-foreground/40",
                  inMonth && !isSel && "text-foreground",
                  isSel && "bg-primary text-primary-foreground font-bold",
                  !isSel && isTd && "ring-1 ring-primary text-primary font-bold",
                )}
              >
                <span className="leading-none">{format(day, "d")}</span>
                {types.length > 0 && !isSel && (
                  <div className="flex gap-0.5">
                    {types.map((t, i) => (
                      <span
                        key={i}
                        className={cn("w-1 h-1 rounded-full", TYPE_DOTS[t] ?? "bg-primary")}
                      />
                    ))}
                  </div>
                )}
                {types.length > 0 && isSel && (
                  <div className="flex gap-0.5">
                    {types.map((_, i) => (
                      <span key={i} className="w-1 h-1 rounded-full bg-primary-foreground/80" />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </Card>

      <div>
        <h3
          className="text-sm font-bold mb-2 capitalize"
          style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
          data-testid="text-selected-day"
        >
          {format(selected, "EEEE d MMMM", { locale: fr })}
        </h3>
        {selectedItems.length === 0 ? (
          <p className="text-sm text-muted-foreground py-3">Rien de prévu ce jour-là.</p>
        ) : (
          <div className="space-y-2">
            {selectedItems.map((item) => (
              <Card
                key={item.id}
                className={cn("p-3 flex items-center gap-3", item.done && "opacity-60")}
                data-testid={`day-item-${item.id}`}
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-xl flex flex-col items-center justify-center text-[10px] font-bold shrink-0",
                    subjectColor(item.subject),
                  )}
                >
                  <span className="text-sm leading-none">
                    {format(new Date(item.dueDate), "HH:mm")}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      "font-semibold text-sm truncate",
                      item.done && "line-through",
                    )}
                  >
                    {item.title}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-xs text-muted-foreground">{item.subject}</span>
                    <span
                      className={cn(
                        "text-[10px] font-medium px-1.5 py-0.5 rounded-full",
                        TYPE_COLORS[item.type],
                      )}
                    >
                      {item.type}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
