import { Router, type IRouter } from "express";
import { db, corrections } from "@workspace/db";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import { and, desc, eq } from "drizzle-orm";
import { CreateCorrectionBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const rows = await db
    .select()
    .from(corrections)
    .where(eq(corrections.userId, req.user!.id))
    .orderBy(desc(corrections.createdAt));
  res.json(rows);
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const [row] = await db
    .select()
    .from(corrections)
    .where(and(eq(corrections.id, id), eq(corrections.userId, req.user!.id)));
  if (!row) return res.status(404).json({ error: "Not found" });
  res.json(row);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  await db
    .delete(corrections)
    .where(and(eq(corrections.id, id), eq(corrections.userId, req.user!.id)));
  res.status(204).end();
});

const SYSTEM_PROMPT = `Tu es Mamik, un correcteur scolaire IA pour des élèves français. On te soumet un exercice (par texte, photo ou lien vers une page de manuel comme i+ interactif ou iParcours).

Ta mission :
- Identifier précisément l'exercice et ses consignes
- Donner la **réponse complète et correcte**, avec les étapes de raisonnement
- Expliquer la méthode pour que l'élève comprenne et puisse refaire seul
- Pour les maths : montrer le calcul détaillé étape par étape
- Pour les langues : corriger en expliquant les règles de grammaire/conjugaison
- Pour les exercices à trous, QCM, vrai/faux : donner explicitement chaque réponse

Format ta réponse en Markdown clair :
- Un titre court rappelant l'exercice
- Une section **Réponse** avec les solutions
- Une section **Explication** avec la démarche
- Si plusieurs questions : numérote-les

Réponds toujours en français, sois précis et complet.`;

const MAX_HTML_LENGTH = 12000;

async function fetchUrl(url: string): Promise<
  | { kind: "image"; mediaType: "image/png" | "image/jpeg" | "image/gif" | "image/webp"; base64: string }
  | { kind: "text"; text: string }
  | { kind: "error"; error: string }
> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; MamikAI/1.0; +https://mamik.ai)",
        Accept: "text/html,application/xhtml+xml,image/*;q=0.9,*/*;q=0.8",
      },
      redirect: "follow",
    });
    if (!res.ok) return { kind: "error", error: `HTTP ${res.status}` };
    const ct = res.headers.get("content-type")?.toLowerCase() ?? "";

    if (ct.startsWith("image/")) {
      const supported = ["image/png", "image/jpeg", "image/gif", "image/webp"];
      const mediaType = supported.includes(ct.split(";")[0]!.trim())
        ? (ct.split(";")[0]!.trim() as "image/png")
        : "image/jpeg";
      const buf = Buffer.from(await res.arrayBuffer());
      return { kind: "image", mediaType, base64: buf.toString("base64") };
    }

    const text = await res.text();
    const stripped = text
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return { kind: "text", text: stripped.slice(0, MAX_HTML_LENGTH) };
  } catch (err) {
    return { kind: "error", error: err instanceof Error ? err.message : "fetch failed" };
  }
}

router.post("/", async (req, res) => {
  const parsed = CreateCorrectionBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.error({ errors: parsed.error.issues }, "Invalid correction body");
    return res.status(400).json({ error: "Invalid body" });
  }
  const { prompt, subject, imageBase64, imageMediaType, url } = parsed.data;

  if (!prompt && !imageBase64 && !url) {
    return res.status(400).json({
      error: "Fournis au moins un texte, une image ou un lien.",
    });
  }

  type ContentBlock =
    | { type: "text"; text: string }
    | {
        type: "image";
        source:
          | { type: "base64"; media_type: string; data: string }
          | { type: "url"; url: string };
      };

  const userContent: ContentBlock[] = [];
  let imageUrlStored: string | null = null;
  let sourceUrlStored: string | null = null;

  if (imageBase64 && imageMediaType) {
    userContent.push({
      type: "image",
      source: { type: "base64", media_type: imageMediaType, data: imageBase64 },
    });
    imageUrlStored = `data:${imageMediaType};base64,${imageBase64.slice(0, 80)}…`;
  }

  if (url) {
    sourceUrlStored = url;
    const fetched = await fetchUrl(url);
    if (fetched.kind === "image") {
      userContent.push({
        type: "image",
        source: { type: "base64", media_type: fetched.mediaType, data: fetched.base64 },
      });
    } else if (fetched.kind === "text") {
      userContent.push({
        type: "text",
        text: `Voici le contenu extrait de la page ${url} :\n\n"""\n${fetched.text}\n"""`,
      });
    } else {
      userContent.push({
        type: "text",
        text: `(Impossible de charger l'URL ${url} : ${fetched.error}. Essaie quand même de répondre à partir des autres informations.)`,
      });
    }
  }

  const userText = prompt?.trim()
    ? prompt.trim()
    : "Corrige cet exercice : identifie la consigne, donne la réponse complète et explique la méthode.";

  userContent.push({ type: "text", text: userText });

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          content: userContent as any,
        },
      ],
    });

    const block = message.content[0];
    const answer = block && block.type === "text" ? block.text : "";

    const titleMatch = answer.match(/^#+\s+(.+)$/m);
    const title =
      titleMatch?.[1]?.trim() ||
      (prompt?.trim().slice(0, 60)) ||
      (url ? new URL(url).hostname : "Correction");

    const [created] = await db
      .insert(corrections)
      .values({
        userId: req.user!.id,
        title,
        prompt: prompt ?? null,
        sourceUrl: sourceUrlStored,
        imageUrl: imageUrlStored,
        subject: subject ?? null,
        answer,
      })
      .returning();

    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err }, "Correction error");
    res.status(500).json({ error: "Erreur lors de la correction" });
  }
});

export default router;
