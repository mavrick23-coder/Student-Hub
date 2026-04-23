import { useMemo, useState } from "react";
import { useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetQuiz,
  useSubmitQuiz,
  getGetQuizQueryKey,
  getListQuizzesQueryKey,
} from "@workspace/api-client-react";
import { Check, X, Trophy, Loader2, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/PageHeader";
import { cn } from "@/lib/utils";

export function QuizPlay() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data: quiz, isLoading } = useGetQuiz(id);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [current, setCurrent] = useState(0);
  const [result, setResult] = useState<{ score: number; total: number; correctIndices: number[] } | null>(null);

  const submit = useSubmitQuiz({
    mutation: {
      onSuccess: (data) => {
        setResult(data);
        qc.invalidateQueries({ queryKey: getGetQuizQueryKey(id) });
        qc.invalidateQueries({ queryKey: getListQuizzesQueryKey() });
      },
    },
  });

  const questions = quiz?.questions ?? [];
  const total = questions.length;
  const answered = Object.keys(answers).length;
  const allAnswered = answered === total && total > 0;

  const progress = useMemo(() => (total > 0 ? ((current + 1) / total) * 100 : 0), [current, total]);

  if (isLoading || !quiz) {
    return (
      <div>
        <PageHeader title="Chargement…" back="/quiz" />
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (result) {
    const pct = Math.round((result.score / result.total) * 100);
    return (
      <div>
        <PageHeader title="Résultats" back="/quiz" />
        <div className="px-4 py-6 space-y-5">
          <Card className="p-6 text-center bg-gradient-to-br from-primary to-purple-600 text-primary-foreground border-0">
            <Trophy className="w-12 h-12 mx-auto mb-3" />
            <p className="text-sm opacity-90">Ton score</p>
            <p
              className="text-5xl font-bold my-2"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
              data-testid="text-score"
            >
              {result.score}/{result.total}
            </p>
            <p className="text-lg font-semibold">{pct}%</p>
          </Card>

          <div className="space-y-3">
            <h2
              className="text-lg font-bold"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            >
              Corrigé
            </h2>
            {questions.map((q, i) => {
              const userAns = answers[i];
              const correct = result.correctIndices[i]!;
              const isRight = userAns === correct;
              return (
                <Card key={q.id} className="p-4" data-testid={`result-question-${i}`}>
                  <div className="flex items-start gap-2 mb-2">
                    <span
                      className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-bold",
                        isRight ? "bg-emerald-500" : "bg-rose-500",
                      )}
                    >
                      {isRight ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    </span>
                    <p className="font-medium text-sm flex-1">{q.question}</p>
                  </div>
                  <div className="space-y-1.5 mt-3">
                    {q.choices.map((c, ci) => (
                      <div
                        key={ci}
                        className={cn(
                          "px-3 py-2 rounded-lg text-sm border",
                          ci === correct
                            ? "bg-emerald-50 dark:bg-emerald-950 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100"
                            : ci === userAns && ci !== correct
                              ? "bg-rose-50 dark:bg-rose-950 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100"
                              : "bg-muted/40 border-transparent",
                        )}
                      >
                        {c}
                      </div>
                    ))}
                  </div>
                  {q.explanation && (
                    <p className="text-xs text-muted-foreground mt-3 italic border-l-2 border-primary/40 pl-3">
                      {q.explanation}
                    </p>
                  )}
                </Card>
              );
            })}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setAnswers({});
                setCurrent(0);
                setResult(null);
              }}
              data-testid="button-retry"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Recommencer
            </Button>
            <Button
              className="flex-1"
              onClick={() => navigate("/quiz")}
              data-testid="button-back-quiz"
            >
              Mes quiz
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[current]!;

  return (
    <div>
      <PageHeader
        title={quiz.title}
        subtitle={`Question ${current + 1} sur ${total}`}
        back="/quiz"
      />
      <div className="px-4 py-4 space-y-5">
        <Progress value={progress} className="h-2" />

        <Card className="p-5">
          <p
            className="text-base font-semibold leading-relaxed"
            style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            data-testid="text-question"
          >
            {q.question}
          </p>
          <div className="mt-4 space-y-2">
            {q.choices.map((c, ci) => {
              const selected = answers[current] === ci;
              return (
                <button
                  key={ci}
                  onClick={() => setAnswers((a) => ({ ...a, [current]: ci }))}
                  className={cn(
                    "w-full text-left px-4 py-3 rounded-xl border text-sm transition-all hover-elevate active-elevate-2",
                    selected
                      ? "border-primary bg-accent text-accent-foreground font-semibold"
                      : "border-card-border bg-card",
                  )}
                  data-testid={`choice-${ci}`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/40",
                      )}
                    >
                      {String.fromCharCode(65 + ci)}
                    </span>
                    {c}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <div className="flex gap-2">
          {current > 0 && (
            <Button
              variant="outline"
              onClick={() => setCurrent((c) => c - 1)}
              data-testid="button-prev"
            >
              Précédent
            </Button>
          )}
          {current < total - 1 ? (
            <Button
              className="flex-1"
              disabled={answers[current] === undefined}
              onClick={() => setCurrent((c) => c + 1)}
              data-testid="button-next"
            >
              Suivant
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              className="flex-1"
              disabled={!allAnswered || submit.isPending}
              onClick={() =>
                submit.mutate({
                  id,
                  data: {
                    answers: Array.from({ length: total }, (_, i) => answers[i] ?? -1),
                  },
                })
              }
              data-testid="button-submit"
            >
              {submit.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Trophy className="w-4 h-4 mr-2" />
              )}
              Voir mon score
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
