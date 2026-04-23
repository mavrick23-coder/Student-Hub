import { useLocation } from "wouter";
import {
  useListAnthropicConversations,
  useCreateAnthropicConversation,
  useDeleteAnthropicConversation,
  getListAnthropicConversationsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { MessageCircle, Plus, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/PageHeader";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export function Historique() {
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data: conversations, isLoading } = useListAnthropicConversations();
  const createConv = useCreateAnthropicConversation({
    mutation: {
      onSuccess: (conv) => navigate(`/chat/${conv.id}`),
    },
  });
  const del = useDeleteAnthropicConversation({
    mutation: {
      onSuccess: () =>
        qc.invalidateQueries({ queryKey: getListAnthropicConversationsQueryKey() }),
    },
  });

  return (
    <div>
      <PageHeader
        title="Discussions"
        subtitle="Tes échanges avec Mamik"
        right={
          <Button
            size="icon"
            onClick={() =>
              createConv.mutate({ data: { title: "Nouvelle discussion" } })
            }
            className="rounded-full"
            data-testid="button-new-chat"
          >
            <Plus className="w-4 h-4" />
          </Button>
        }
      />

      <div className="px-4 py-4 space-y-2">
        {isLoading && (
          <p className="text-sm text-muted-foreground text-center py-8">
            Chargement…
          </p>
        )}

        {!isLoading && conversations?.length === 0 && (
          <Card className="p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-3">
              <Sparkles className="w-7 h-7 text-primary" />
            </div>
            <h3
              className="font-bold text-base"
              style={{ fontFamily: "Outfit, var(--app-font-sans)" }}
            >
              Aucune discussion
            </h3>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Pose ta première question à Mamik.
            </p>
            <Button
              onClick={() =>
                createConv.mutate({ data: { title: "Nouvelle discussion" } })
              }
              data-testid="button-start-chat"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle discussion
            </Button>
          </Card>
        )}

        {conversations?.map((c) => (
          <Card
            key={c.id}
            className="p-3 flex items-center gap-3 hover-elevate active-elevate-2 cursor-pointer"
            onClick={() => navigate(`/chat/${c.id}`)}
            data-testid={`card-conversation-${c.id}`}
          >
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{c.title}</p>
              <p className="text-xs text-muted-foreground">
                {format(new Date(c.createdAt), "d MMM yyyy 'à' HH:mm", { locale: fr })}
              </p>
            </div>
            <Button
              size="icon"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                if (confirm("Supprimer cette discussion ?")) {
                  del.mutate({ id: c.id });
                }
              }}
              data-testid={`button-delete-${c.id}`}
              className="rounded-full text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
