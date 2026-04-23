import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListAgendaItems,
  useCreateAgendaItem,
  useUpdateAgendaItem,
  useDeleteAgendaItem,
  getListAgendaItemsQueryKey,
  getListUpcomingAgendaItemsQueryKey,
  getGetDashboardStatsQueryKey,
} from "@workspace/api-client-react";
import { Calendar, Plus, Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { PageHeader } from "@/components/PageHeader";
import { AgendaCalendar } from "@/components/AgendaCalendar";
import { NotificationToggle } from "@/components/NotificationToggle";
import { SUBJECTS, TYPES, TYPE_COLORS, subjectColor } from "@/lib/subjects";
import { cn } from "@/lib/utils";
import { format, isPast, isToday, isTomorrow } from "date-fns";
import { fr } from "date-fns/locale";

function formatDue(d: Date) {
  if (isToday(d)) return `Aujourd'hui • ${format(d, "HH:mm")}`;
  if (isTomorrow(d)) return `Demain • ${format(d, "HH:mm")}`;
  return format(d, "EEE d MMM • HH:mm", { locale: fr });
}

export function Agenda() {
  const qc = useQueryClient();
  const { data: items } = useListAgendaItems();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("Mathématiques");
  const [type, setType] = useState("devoir");
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const [dueDate, setDueDate] = useState(format(tomorrow, "yyyy-MM-dd"));
  const [dueTime, setDueTime] = useState("18:00");

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getListAgendaItemsQueryKey() });
    qc.invalidateQueries({ queryKey: getListUpcomingAgendaItemsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
  };

  const create = useCreateAgendaItem({ mutation: { onSuccess: () => { invalidate(); setOpen(false); resetForm(); } } });
  const update = useUpdateAgendaItem({ mutation: { onSuccess: invalidate } });
  const del = useDeleteAgendaItem({ mutation: { onSuccess: invalidate } });

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setSubject("Mathématiques");
    setType("devoir");
    setDueDate(format(tomorrow, "yyyy-MM-dd"));
    setDueTime("18:00");
  };

  const grouped = useMemo(() => {
    if (!items) return { overdue: [], pending: [], done: [] };
    const overdue = items.filter((i) => !i.done && isPast(new Date(i.dueDate)) && !isToday(new Date(i.dueDate)));
    const pending = items.filter((i) => !i.done && !overdue.includes(i));
    const done = items.filter((i) => i.done);
    return { overdue, pending, done };
  }, [items]);

  const handleCreate = () => {
    if (!title.trim()) return;
    const due = new Date(`${dueDate}T${dueTime}`).toISOString();
    create.mutate({
      data: {
        title: title.trim(),
        description: description.trim() || undefined,
        subject,
        type: type as "devoir" | "examen" | "cours" | "projet",
        dueDate: due,
      },
    });
  };

  const renderItem = (item: NonNullable<typeof items>[number]) => {
    const due = new Date(item.dueDate);
    const overdue = !item.done && isPast(due) && !isToday(due);
    return (
      <Card
        key={item.id}
        className={cn("p-3 flex items-start gap-3", item.done && "opacity-60")}
        data-testid={`agenda-item-${item.id}`}
      >
        <button
          onClick={() => update.mutate({ id: item.id, data: { done: !item.done } })}
          className={cn(
            "w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors",
            item.done
              ? "bg-primary border-primary text-primary-foreground"
              : "border-muted-foreground/40 hover:border-primary",
          )}
          data-testid={`toggle-done-${item.id}`}
        >
          {item.done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
        </button>
        <div className="flex-1 min-w-0">
          <p className={cn("font-semibold text-sm", item.done && "line-through")}>
            {item.title}
          </p>
          {item.description && (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
              {item.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full", subjectColor(item.subject))}>
              {item.subject}
            </span>
            <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full", TYPE_COLORS[item.type])}>
              {item.type}
            </span>
            <span className={cn("text-[11px]", overdue ? "text-rose-600 font-semibold" : "text-muted-foreground")}>
              {formatDue(due)}
            </span>
          </div>
        </div>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => del.mutate({ id: item.id })}
          data-testid={`button-delete-agenda-${item.id}`}
          className="rounded-full text-muted-foreground hover:text-destructive shrink-0"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </Card>
    );
  };

  return (
    <div>
      <PageHeader
        title="Agenda"
        subtitle="Devoirs, examens, cours, projets"
        right={
          <div className="flex items-center gap-1">
            <NotificationToggle compact />
            <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="icon" className="rounded-full" data-testid="button-new-agenda">
                <Plus className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle style={{ fontFamily: "Outfit, var(--app-font-sans)" }}>
                  Nouvelle échéance
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="ag-title">Titre</Label>
                  <Input
                    id="ag-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex : Contrôle de maths"
                    className="mt-1"
                    data-testid="input-agenda-title"
                  />
                </div>
                <div>
                  <Label htmlFor="ag-desc">Description (facultatif)</Label>
                  <Textarea
                    id="ag-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    className="mt-1"
                    data-testid="input-agenda-desc"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Matière</Label>
                    <Select value={subject} onValueChange={setSubject}>
                      <SelectTrigger className="mt-1" data-testid="select-agenda-subject">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SUBJECTS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Type</Label>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger className="mt-1" data-testid="select-agenda-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="ag-date">Date</Label>
                    <Input
                      id="ag-date"
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="mt-1"
                      data-testid="input-agenda-date"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ag-time">Heure</Label>
                    <Input
                      id="ag-time"
                      type="time"
                      value={dueTime}
                      onChange={(e) => setDueTime(e.target.value)}
                      className="mt-1"
                      data-testid="input-agenda-time"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleCreate}
                  disabled={!title.trim() || create.isPending}
                  className="w-full"
                  data-testid="button-create-agenda"
                >
                  Ajouter
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          </div>
        }
      />

      <div className="px-4 py-4 space-y-5">
        <Tabs defaultValue="list">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="list" data-testid="tab-list">Liste</TabsTrigger>
            <TabsTrigger value="calendar" data-testid="tab-calendar">Calendrier</TabsTrigger>
          </TabsList>
          <TabsContent value="calendar" className="mt-4">
            <AgendaCalendar items={items ?? []} />
          </TabsContent>
          <TabsContent value="list" className="mt-4 space-y-5">
        {(!items || items.length === 0) && (
          <Card className="p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-7 h-7 text-primary" />
            </div>
            <h3
              className="font-bold text-base"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            >
              Agenda vide
            </h3>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Ajoute tes prochains devoirs et examens.
            </p>
            <Button onClick={() => setOpen(true)} data-testid="button-add-first">
              <Plus className="w-4 h-4 mr-2" />
              Ajouter
            </Button>
          </Card>
        )}

        {grouped.overdue.length > 0 && (
          <section>
            <h2 className="text-sm font-bold text-rose-600 mb-2 uppercase tracking-wide">
              En retard
            </h2>
            <div className="space-y-2">{grouped.overdue.map(renderItem)}</div>
          </section>
        )}

        {grouped.pending.length > 0 && (
          <section>
            <h2 className="text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
              À venir
            </h2>
            <div className="space-y-2">{grouped.pending.map(renderItem)}</div>
          </section>
        )}

        {grouped.done.length > 0 && (
          <section>
            <h2 className="text-sm font-bold text-muted-foreground mb-2 uppercase tracking-wide">
              Terminés
            </h2>
            <div className="space-y-2">{grouped.done.map(renderItem)}</div>
          </section>
        )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
