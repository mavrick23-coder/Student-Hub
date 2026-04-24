import { useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetAnthropicConversation,
  getGetAnthropicConversationQueryKey,
} from "@workspace/api-client-react";
import { Send, Sparkles, Loader2, Camera, Image as ImageIcon, Paperclip, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/PageHeader";
import { cn } from "@/lib/utils";
import { API_BASE } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

interface StreamingMessage {
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

type AttachedImage = { dataUrl: string; base64: string; mediaType: string };

const SUPPORTED_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

async function fileToImage(file: File): Promise<AttachedImage> {
  if (!SUPPORTED_TYPES.includes(file.type)) {
    throw new Error("Format d'image non pris en charge (PNG, JPEG, GIF, WEBP).");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image trop lourde (max 5 Mo).");
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1] ?? "";
      resolve({ dataUrl, base64, mediaType: file.type });
    };
    reader.onerror = () => reject(new Error("Erreur de lecture du fichier."));
    reader.readAsDataURL(file);
  });
}

export function Chat() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { refresh: refreshAuth } = useAuth();
  const { toast } = useToast();
  const { data: conv, isLoading } = useGetAnthropicConversation(id);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState<StreamingMessage | null>(null);
  const [sending, setSending] = useState(false);
  const [optimisticUser, setOptimisticUser] = useState<string | null>(null);
  const [attached, setAttached] = useState<AttachedImage | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [conv?.messages, streaming, optimisticUser]);

  const allMessages = [
    ...(conv?.messages ?? []),
    ...(optimisticUser ? [{ role: "user" as const, content: optimisticUser, id: -1, conversationId: id, createdAt: new Date().toISOString() }] : []),
    ...(streaming ? [{ role: "assistant" as const, content: streaming.content, id: -2, conversationId: id, createdAt: new Date().toISOString() }] : []),
  ];

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const img = await fileToImage(file);
      setAttached(img);
    } catch (err) {
      toast({
        title: "Erreur",
        description: err instanceof Error ? err.message : "Impossible de charger l'image.",
        variant: "destructive",
      });
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !attached) || sending) return;
    const content = input.trim();
    const image = attached;
    setInput("");
    setAttached(null);
    setSending(true);
    setOptimisticUser(content + (image ? "\n\n[Image jointe]" : ""));
    setStreaming({ role: "assistant", content: "", streaming: true });

    try {
      const res = await fetch(`${API_BASE}/anthropic/conversations/${id}/messages`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          imageBase64: image?.base64,
          imageMediaType: image?.mediaType,
        }),
      });

      if (res.status === 402) {
        const data = await res.json().catch(() => ({}));
        toast({
          title: "Limite atteinte",
          description:
            data.detail ?? "Tu as atteint ta limite quotidienne. Passe à Premium pour continuer.",
          variant: "destructive",
        });
        navigate("/premium");
        return;
      }

      if (!res.ok || !res.body) throw new Error("Stream failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let acc = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (!payload) continue;
          try {
            const parsed = JSON.parse(payload);
            if (parsed.content) {
              acc += parsed.content;
              setStreaming({ role: "assistant", content: acc, streaming: true });
            }
            if (parsed.done) break;
            if (parsed.error) {
              toast({ title: "Erreur", description: parsed.error, variant: "destructive" });
            }
          } catch {
            // ignore
          }
        }
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer le message.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
      setStreaming(null);
      setOptimisticUser(null);
      qc.invalidateQueries({ queryKey: getGetAnthropicConversationQueryKey(id) });
      refreshAuth();
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col h-screen">
        <PageHeader title="Chargement…" back="/" />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      <PageHeader title={conv?.title ?? "Discussion"} back="/historique" />

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-44">
        {allMessages.length === 0 && (
          <div className="text-center py-12 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center mx-auto text-primary-foreground">
              <Sparkles className="w-7 h-7" />
            </div>
            <h2
              className="text-lg font-bold"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            >
              Bonjour, je suis Mamik
            </h2>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              Pose-moi une question, montre-moi ton devoir en photo, ou demande-moi d'expliquer un concept.
            </p>
          </div>
        )}

        {allMessages.map((m, idx) => (
          <div
            key={`${m.id}-${idx}`}
            className={cn(
              "flex gap-2",
              m.role === "user" ? "justify-end" : "justify-start",
            )}
            data-testid={`message-${m.role}-${idx}`}
          >
            {m.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-primary-foreground shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
            )}
            <div
              className={cn(
                "max-w-[82%] rounded-2xl px-4 py-2.5 text-sm",
                m.role === "user"
                  ? "bg-primary text-primary-foreground rounded-tr-sm"
                  : "bg-card border border-card-border rounded-tl-sm",
              )}
            >
              {m.role === "assistant" ? (
                <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-headings:my-2 prose-pre:my-2 prose-pre:bg-muted prose-pre:text-foreground prose-pre:p-3 prose-pre:rounded-xl prose-pre:overflow-x-auto prose-code:text-foreground prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-[0.85em] prose-code:font-mono prose-code:before:hidden prose-code:after:hidden prose-pre:[&_code]:bg-transparent prose-pre:[&_code]:p-0 prose-pre:[&_code]:text-foreground">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {m.content || "…"}
                  </ReactMarkdown>
                  {streaming?.streaming && idx === allMessages.length - 1 && (
                    <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-0.5 align-middle" />
                  )}
                </div>
              ) : (
                <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="fixed bottom-16 left-0 right-0 bg-background/95 backdrop-blur-md border-t border-card-border">
        <div className="max-w-2xl mx-auto p-3 space-y-2">
          {attached && (
            <div className="relative inline-block">
              <img
                src={attached.dataUrl}
                alt="Aperçu"
                className="w-20 h-20 object-cover rounded-xl border border-card-border"
                data-testid="image-preview"
              />
              <button
                onClick={() => setAttached(null)}
                className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center"
                data-testid="button-remove-image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <div className="flex items-end gap-1.5">
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <input
              ref={galleryRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <Button
              size="icon"
              variant="ghost"
              onClick={() => cameraRef.current?.click()}
              className="rounded-full w-10 h-10 shrink-0 text-muted-foreground"
              data-testid="button-camera"
              disabled={sending}
              title="Prendre une photo"
            >
              <Camera className="w-4 h-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => galleryRef.current?.click()}
              className="rounded-full w-10 h-10 shrink-0 text-muted-foreground"
              data-testid="button-gallery"
              disabled={sending}
              title="Galerie"
            >
              <ImageIcon className="w-4 h-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => fileRef.current?.click()}
              className="rounded-full w-10 h-10 shrink-0 text-muted-foreground"
              data-testid="button-file"
              disabled={sending}
              title="Fichier"
            >
              <Paperclip className="w-4 h-4" />
            </Button>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Pose ta question…"
              rows={1}
              className="resize-none min-h-[44px] max-h-32 rounded-2xl bg-card"
              data-testid="input-chat"
              disabled={sending}
            />
            <Button
              onClick={handleSend}
              disabled={(!input.trim() && !attached) || sending}
              size="icon"
              className="rounded-full w-11 h-11 shrink-0"
              data-testid="button-send"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
