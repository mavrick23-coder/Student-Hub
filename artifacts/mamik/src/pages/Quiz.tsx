import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListQuizzes,
  useGenerateQuiz,
  useDeleteQuiz,
  getListQuizzesQueryKey,
} from "@workspace/api-client-react";
import { BookOpen, Plus, Trash2, Loader2, Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { PageHeader } from "@/components/PageHeader";
import { SUBJECTS, DIFFICULTIES, subjectColor } from "@/lib/subjects";
import { cn } from "@/lib/utils";

export function QuizList() {
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data: quizzes, isLoading } = useListQuizzes();
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState<string>("Mathématiques");
  const [difficulty, setDifficulty] = useState<string>("moyen");
  const [count, setCount] = useState(5);

  const generate = useGenerateQuiz({
    mutation: {
      onSuccess: (quiz) => {
        setOpen(false);
        setTopic("");
        qc.invalidateQueries({ queryKey: getListQuizzesQueryKey() });
        navigate(`/quiz/${quiz.id}`);
      },
    },
  });

  const del = useDeleteQuiz({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListQuizzesQueryKey() }),
    },
  });

  const handleGenerate = () => {
    if (!topic.trim()) return;
    generate.mutate({
      data: {
        topic: topic.trim(),
        subject,
        difficulty: difficulty as "facile" | "moyen" | "difficile",
        questionCount: count,
      },
    });
  };

  return (
    <div>
      <PageHeader
        title="Quiz"
        subtitle="Teste tes connaissances"
        right={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="icon" className="rounded-full" data-testid="button-new-quiz">
                <Plus className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle
                  style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
                  className="flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5 text-primary" />
                  Générer un quiz
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="topic">Sujet</Label>
                  <Input
                    id="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Ex : Les fonctions affines"
                    className="mt-1"
                    data-testid="input-topic"
                  />
                </div>
                <div>
                  <Label>Matière</Label>
                  <Select value={subject} onValueChange={setSubject}>
                    <SelectTrigger className="mt-1" data-testid="select-subject">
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
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Difficulté</Label>
                    <Select value={difficulty} onValueChange={setDifficulty}>
                      <SelectTrigger className="mt-1" data-testid="select-difficulty">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DIFFICULTIES.map((d) => (
                          <SelectItem key={d.value} value={d.value}>
                            {d.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="count">Questions</Label>
                    <Input
                      id="count"
                      type="number"
                      min={3}
                      max={15}
                      value={count}
                      onChange={(e) => setCount(Number(e.target.value))}
                      className="mt-1"
                      data-testid="input-count"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleGenerate}
                  disabled={!topic.trim() || generate.isPending}
                  className="w-full"
                  data-testid="button-generate"
                >
                  {generate.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Génération en cours…
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Générer le quiz
                    </>
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="px-4 py-4 space-y-2">
        {isLoading && (
          <p className="text-sm text-muted-foreground text-center py-8">Chargement…</p>
        )}

        {!isLoading && quizzes?.length === 0 && (
          <Card className="p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-7 h-7 text-primary" />
            </div>
            <h3
              className="font-bold text-base"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            >
              Aucun quiz
            </h3>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Génère ton premier quiz personnalisé.
            </p>
            <Button onClick={() => setOpen(true)} data-testid="button-create-first-quiz">
              <Sparkles className="w-4 h-4 mr-2" />
              Créer un quiz
            </Button>
          </Card>
        )}

        {quizzes?.map((q) => {
          const score = q.lastScore;
          const total = q.lastTotal;
          const pct = score !== null && score !== undefined && total ? Math.round((score / total) * 100) : null;
          return (
            <Card
              key={q.id}
              className="p-4 hover-elevate active-elevate-2 cursor-pointer"
              onClick={() => navigate(`/quiz/${q.id}`)}
              data-testid={`card-quiz-${q.id}`}
            >
              <div className="flex items-start gap-3">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", subjectColor(q.subject))}>
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate">{q.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {q.subject} • {q.questions.length} questions • {q.difficulty}
                  </p>
                  {pct !== null && (
                    <div className="flex items-center gap-1.5 mt-2">
                      <Trophy className="w-3.5 h-3.5 text-amber-500" />
                      <span className="text-xs font-semibold">
                        {score}/{total} ({pct}%)
                      </span>
                    </div>
                  )}
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm("Supprimer ce quiz ?")) del.mutate({ id: q.id });
                  }}
                  data-testid={`button-delete-quiz-${q.id}`}
                  className="rounded-full text-muted-foreground hover:text-destructive shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
