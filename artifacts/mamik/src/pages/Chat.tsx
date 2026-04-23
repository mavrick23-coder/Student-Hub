import { useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetAnthropicConversation,
  getGetAnthropicConversationQueryKey,
} from "@workspace/api-client-react";
import { Send, Sparkles, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/PageHeader";
import { cn } from "@/lib/utils";
import { API_BASE } from "@/lib/queryClient";

interface StreamingMessage {
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

export function Chat() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data: conv, isLoading } = useGetAnthropicConversation(id);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState<StreamingMessage | null>(null);
  const [sending, setSending] = useState(false);
  const [optimisticUser, setOptimisticUser] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [conv?.messages, streaming, optimisticUser]);

  const allMessages = [
    ...(conv?.messages ?? []),
    ...(optimisticUser ? [{ role: "user" as const, content: optimisticUser, id: -1, conversationId: id, createdAt: new Date().toISOString() }] : []),
    ...(streaming ? [{ role: "assistant" as const, content: streaming.content, id: -2, conversationId: id, createdAt: new Date().toISOString() }] : []),
  ];

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    const content = input.trim();
    setInput("");
    setSending(true);
    setOptimisticUser(content);
    setStreaming({ role: "assistant", content: "", streaming: true });

    try {
      const res = await fetch(`${API_BASE}/anthropic/conversations/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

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
            if (parsed.done) {
              break;
            }
          } catch {
            // ignore
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
      setStreaming(null);
      setOptimisticUser(null);
      qc.invalidateQueries({ queryKey: getGetAnthropicConversationQueryKey(id) });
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

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-32">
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
              Pose-moi une question, montre-moi ton devoir ou demande-moi d'expliquer un concept.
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
                <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-headings:my-2 prose-pre:my-2 prose-pre:bg-muted prose-code:before:hidden prose-code:after:hidden">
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
        <div className="max-w-2xl mx-auto p-3 flex items-end gap-2">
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
            disabled={!input.trim() || sending}
            size="icon"
            className="rounded-full w-11 h-11 shrink-0"
            data-testid="button-send"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
