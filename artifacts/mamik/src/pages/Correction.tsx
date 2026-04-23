import { useRef, useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListCorrections,
  useCreateCorrection,
  useDeleteCorrection,
  getListCorrectionsQueryKey,
} from "@workspace/api-client-react";
import {
  Camera,
  Link as LinkIcon,
  Sparkles,
  Loader2,
  Trash2,
  X,
  ScanLine,
  CheckCircle2,
  ImageIcon,
  Image as ImageLib,
  FolderOpen,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { PageHeader } from "@/components/PageHeader";
import { SUBJECTS, subjectColor } from "@/lib/subjects";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const SUPPORTED_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];

export function Correction() {
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data: history } = useListCorrections();
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"image" | "url">("image");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMediaType, setImageMediaType] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [prompt, setPrompt] = useState("");
  const [subject, setSubject] = useState<string>("Mathématiques");
  const [error, setError] = useState<string | null>(null);

  const create = useCreateCorrection({
    mutation: {
      onSuccess: (correction) => {
        qc.invalidateQueries({ queryKey: getListCorrectionsQueryKey() });
        navigate(`/correction/${correction.id}`);
      },
      onError: () => setError("Une erreur est survenue. Réessaie."),
    },
  });

  const del = useDeleteCorrection({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListCorrectionsQueryKey() }),
    },
  });

  const handleFile = (file: File) => {
    setError(null);
    if (!SUPPORTED_TYPES.includes(file.type)) {
      setError("Format non supporté. Utilise PNG, JPEG, GIF ou WebP.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Image trop volumineuse (max 8 Mo).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1] ?? "";
      setImageBase64(base64);
      setImageMediaType(file.type);
      setImagePreview(result);
    };
    reader.readAsDataURL(file);
  };

  const reset = () => {
    setImageBase64(null);
    setImageMediaType(null);
    setImagePreview(null);
    if (cameraRef.current) cameraRef.current.value = "";
    if (libraryRef.current) libraryRef.current.value = "";
    if (fileRef.current) fileRef.current.value = "";
  };

  const submit = () => {
    setError(null);
    if (tab === "image" && !imageBase64) {
      setError("Ajoute d'abord une photo de l'exercice.");
      return;
    }
    if (tab === "url" && !url.trim()) {
      setError("Colle un lien vers l'exercice.");
      return;
    }
    create.mutate({
      data: {
        prompt: prompt.trim() || undefined,
        subject,
        imageBase64: tab === "image" ? imageBase64 ?? undefined : undefined,
        imageMediaType: tab === "image"
          ? (imageMediaType as "image/png" | "image/jpeg" | "image/gif" | "image/webp" | undefined)
          : undefined,
        url: tab === "url" ? url.trim() : undefined,
      },
    });
  };

  return (
    <div>
      <PageHeader
        title="Corriger"
        subtitle="Photo ou lien — Mamik te donne la réponse"
      />

      <div className="px-4 py-4 space-y-5">
        <Card className="p-4 space-y-4">
          <Tabs value={tab} onValueChange={(v) => setTab(v as "image" | "url")}>
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="image" data-testid="tab-image">
                <Camera className="w-4 h-4 mr-2" />
                Photo
              </TabsTrigger>
              <TabsTrigger value="url" data-testid="tab-url">
                <LinkIcon className="w-4 h-4 mr-2" />
                Lien
              </TabsTrigger>
            </TabsList>

            <TabsContent value="image" className="mt-4">
              <input
                ref={cameraRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
                className="hidden"
                data-testid="input-camera"
              />
              <input
                ref={libraryRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
                className="hidden"
                data-testid="input-library"
              />
              <input
                ref={fileRef}
                type="file"
                accept={SUPPORTED_TYPES.join(",")}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
                className="hidden"
                data-testid="input-file"
              />
              {imagePreview ? (
                <div className="relative rounded-2xl overflow-hidden border border-card-border">
                  <img
                    src={imagePreview}
                    alt="Aperçu de l'exercice"
                    className="w-full max-h-72 object-contain bg-muted"
                    data-testid="img-preview"
                  />
                  <Button
                    size="icon"
                    variant="secondary"
                    onClick={reset}
                    className="absolute top-2 right-2 rounded-full shadow-md"
                    data-testid="button-clear-image"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-center pb-1">
                    <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-2">
                      <ScanLine className="w-7 h-7 text-primary" />
                    </div>
                    <p className="font-semibold text-sm text-foreground">Comment veux-tu envoyer l'exercice ?</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => cameraRef.current?.click()}
                      className="flex flex-col items-center gap-2 px-2 py-4 rounded-xl border border-card-border bg-card hover-elevate active-elevate-2 transition-all"
                      data-testid="button-camera"
                    >
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Camera className="w-5 h-5 text-primary" />
                      </div>
                      <span className="text-xs font-semibold text-foreground">Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => libraryRef.current?.click()}
                      className="flex flex-col items-center gap-2 px-2 py-4 rounded-xl border border-card-border bg-card hover-elevate active-elevate-2 transition-all"
                      data-testid="button-library"
                    >
                      <div className="w-10 h-10 rounded-xl bg-pink-100 dark:bg-pink-950 flex items-center justify-center">
                        <ImageLib className="w-5 h-5 text-pink-600 dark:text-pink-300" />
                      </div>
                      <span className="text-xs font-semibold text-foreground">Galerie</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="flex flex-col items-center gap-2 px-2 py-4 rounded-xl border border-card-border bg-card hover-elevate active-elevate-2 transition-all"
                      data-testid="button-files"
                    >
                      <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 flex items-center justify-center">
                        <FolderOpen className="w-5 h-5 text-amber-600 dark:text-amber-300" />
                      </div>
                      <span className="text-xs font-semibold text-foreground">Fichiers</span>
                    </button>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="url" className="mt-4">
              <Label htmlFor="url-input">Lien vers l'exercice</Label>
              <Input
                id="url-input"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://… (i+ interactif, iParcours, manuel en ligne…)"
                className="mt-1"
                data-testid="input-url"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Mamik récupère le contenu de la page (texte ou image) puis le corrige.
              </p>
            </TabsContent>
          </Tabs>

          <div>
            <Label>Matière</Label>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger className="mt-1" data-testid="select-correction-subject">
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
            <Label htmlFor="prompt">Consigne ou question (facultatif)</Label>
            <Textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex : Corrige la question 3, ou explique-moi la méthode."
              rows={2}
              className="mt-1"
              data-testid="input-prompt"
            />
          </div>

          {error && (
            <div className="text-sm text-rose-600 bg-rose-50 dark:bg-rose-950 dark:text-rose-300 px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          <Button
            onClick={submit}
            disabled={create.isPending}
            className="w-full"
            data-testid="button-correct"
          >
            {create.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Mamik analyse l'exercice…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Corriger avec Mamik
              </>
            )}
          </Button>
        </Card>

        {history && history.length > 0 && (
          <section>
            <h2
              className="text-lg font-bold mb-3 tracking-tight"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            >
              Historique
            </h2>
            <div className="space-y-2">
              {history.map((c) => (
                <Card
                  key={c.id}
                  className="p-3 flex items-start gap-3 hover-elevate active-elevate-2 cursor-pointer"
                  onClick={() => navigate(`/correction/${c.id}`)}
                  data-testid={`card-correction-${c.id}`}
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                      c.subject ? subjectColor(c.subject) : "bg-accent text-primary",
                    )}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{c.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {c.subject && (
                        <span className="text-xs text-muted-foreground">{c.subject}</span>
                      )}
                      {c.imageUrl && <ImageIcon className="w-3 h-3 text-muted-foreground" />}
                      {c.sourceUrl && <LinkIcon className="w-3 h-3 text-muted-foreground" />}
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(c.createdAt), "d MMM HH:mm", { locale: fr })}
                      </span>
                    </div>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm("Supprimer cette correction ?")) del.mutate({ id: c.id });
                    }}
                    data-testid={`button-delete-correction-${c.id}`}
                    className="rounded-full text-muted-foreground hover:text-destructive shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
