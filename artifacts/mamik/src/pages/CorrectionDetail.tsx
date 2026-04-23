import { useParams } from "wouter";
import { useGetCorrection } from "@workspace/api-client-react";
import { Loader2, ExternalLink, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/PageHeader";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export function CorrectionDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data: correction, isLoading } = useGetCorrection(id);

  if (isLoading || !correction) {
    return (
      <div>
        <PageHeader title="Chargement…" back="/correction" />
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={correction.title} back="/correction" />
      <div className="px-4 py-4 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {correction.subject && (
            <span className="px-2 py-0.5 rounded-full bg-accent text-accent-foreground font-medium">
              {correction.subject}
            </span>
          )}
          <span>
            {format(new Date(correction.createdAt), "EEEE d MMMM 'à' HH:mm", { locale: fr })}
          </span>
        </div>

        {correction.sourceUrl && (
          <a
            href={correction.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-primary font-medium"
            data-testid="link-source"
          >
            <ExternalLink className="w-4 h-4" />
            Voir la source
          </a>
        )}

        {correction.prompt && (
          <Card className="p-4 bg-muted/50 border-card-border">
            <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wide">
              Ta consigne
            </p>
            <p className="text-sm">{correction.prompt}</p>
          </Card>
        )}

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-primary-foreground">
              <Sparkles className="w-4 h-4" />
            </div>
            <p
              className="font-bold text-sm"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            >
              Correction de Mamik
            </p>
          </div>
          <div
            className="prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-headings:my-3 prose-pre:my-2 prose-pre:bg-muted prose-code:before:hidden prose-code:after:hidden"
            data-testid="correction-answer"
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{correction.answer}</ReactMarkdown>
          </div>
        </Card>
      </div>
    </div>
  );
}
