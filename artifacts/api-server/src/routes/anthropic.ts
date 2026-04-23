import { Router, type IRouter } from "express";
import { db, conversations, messages } from "@workspace/db";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import { asc, desc, eq } from "drizzle-orm";
import { CreateAnthropicConversationBody, SendAnthropicMessageBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/conversations", async (_req, res) => {
  const rows = await db.select().from(conversations).orderBy(desc(conversations.createdAt));
  res.json(rows);
});

router.post("/conversations", async (req, res) => {
  const parsed = CreateAnthropicConversationBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid body" });
  }
  const [created] = await db
    .insert(conversations)
    .values({ title: parsed.data.title })
    .returning();
  res.status(201).json(created);
});

router.get("/conversations/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
  if (!conv) return res.status(404).json({ error: "Not found" });
  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(asc(messages.createdAt));
  res.json({ ...conv, messages: msgs });
});

router.delete("/conversations/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const result = await db.delete(conversations).where(eq(conversations.id, id)).returning();
  if (result.length === 0) return res.status(404).json({ error: "Not found" });
  res.status(204).end();
});

router.get("/conversations/:id/messages", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(asc(messages.createdAt));
  res.json(msgs);
});

const SYSTEM_PROMPT = `Tu es Mamik, un assistant scolaire IA bienveillant et patient pour des étudiants français du collège, lycée et université.

Ton rôle :
- Expliquer des concepts clairement avec des exemples concrets
- Corriger les devoirs en montrant les erreurs et en expliquant la bonne démarche étape par étape
- Aider à comprendre, pas seulement donner les réponses
- Encourager l'élève et célébrer ses progrès

Style :
- Réponds toujours en français
- Utilise du Markdown (titres, listes, gras, blocs de code) pour structurer
- Pour les maths : utilise un formatage clair (ex: 2x + 5 = 15 → 2x = 10 → x = 5)
- Sois concis mais complet, chaleureux mais pas familier

Tu ne fais jamais le devoir entier à la place de l'élève, tu l'aides à le faire lui-même.`;

router.post("/conversations/:id/messages", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });

  const parsed = SendAnthropicMessageBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid body" });
  }

  const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
  if (!conv) return res.status(404).json({ error: "Conversation not found" });

  await db.insert(messages).values({
    conversationId: id,
    role: "user",
    content: parsed.data.content,
  });

  const isFirstMessage =
    !conv.title || conv.title.trim() === "" || conv.title === "Nouvelle discussion";
  if (isFirstMessage) {
    const raw = parsed.data.content.replace(/\s+/g, " ").trim();
    const firstSentence = raw.split(/(?<=[.?!])\s/)[0] ?? raw;
    let title = firstSentence.length > 60 ? firstSentence.slice(0, 57).trim() + "…" : firstSentence;
    if (!title) title = "Nouvelle discussion";
    title = title.charAt(0).toUpperCase() + title.slice(1);
    await db.update(conversations).set({ title }).where(eq(conversations.id, id));
  }

  const history = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(asc(messages.createdAt));

  const chatMessages = history.map((m) => ({
    role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
    content: m.content,
  }));

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  let fullResponse = "";

  try {
    const stream = anthropic.messages.stream({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      system: SYSTEM_PROMPT,
      messages: chatMessages,
    });

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        fullResponse += event.delta.text;
        res.write(`data: ${JSON.stringify({ content: event.delta.text })}\n\n`);
      }
    }

    await db.insert(messages).values({
      conversationId: id,
      role: "assistant",
      content: fullResponse,
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "Anthropic stream error");
    res.write(`data: ${JSON.stringify({ error: "Une erreur est survenue" })}\n\n`);
    res.end();
  }
});

export default router;
