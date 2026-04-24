import { Router, type IRouter } from "express";
import { db, quizzes, type QuizQuestion } from "@workspace/db";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import { and, desc, eq } from "drizzle-orm";
import { GenerateQuizBody, SubmitQuizBody } from "@workspace/api-zod";
import { enforceQuizLimit, FREE_QUIZ_QUESTIONS } from "../middlewares/limits";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const rows = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.userId, req.user!.id))
    .orderBy(desc(quizzes.createdAt));
  res.json(rows);
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const [row] = await db
    .select()
    .from(quizzes)
    .where(and(eq(quizzes.id, id), eq(quizzes.userId, req.user!.id)));
  if (!row) return res.status(404).json({ error: "Not found" });
  res.json(row);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  await db.delete(quizzes).where(and(eq(quizzes.id, id), eq(quizzes.userId, req.user!.id)));
  res.status(204).end();
});

const QUIZ_SYSTEM = `Tu es un générateur de quiz pédagogique pour des étudiants français. Tu réponds UNIQUEMENT en JSON valide, sans texte avant ou après. Toutes les questions, choix et explications sont en français.`;

router.post("/", enforceQuizLimit, async (req, res) => {
  const parsed = GenerateQuizBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.error({ errors: parsed.error.issues }, "Invalid quiz body");
    return res.status(400).json({ error: "Invalid body" });
  }
  let { topic, subject, difficulty, questionCount } = parsed.data;
  if (req.user!.plan !== "premium" && questionCount > FREE_QUIZ_QUESTIONS) {
    questionCount = FREE_QUIZ_QUESTIONS;
  }

  const prompt = `Génère un quiz de ${questionCount} questions à choix multiples (4 choix par question) sur le sujet suivant.

Matière : ${subject}
Sujet précis : ${topic}
Difficulté : ${difficulty}

Réponds en JSON strict avec ce format exact, sans markdown, sans backticks :
{
  "title": "titre court du quiz",
  "questions": [
    {
      "id": "q1",
      "question": "énoncé de la question",
      "choices": ["choix A", "choix B", "choix C", "choix D"],
      "correctIndex": 0,
      "explanation": "explication courte de la bonne réponse"
    }
  ]
}

correctIndex est l'index (0-3) du bon choix. Génère exactement ${questionCount} questions, variées et pertinentes pour le niveau ${difficulty}.`;

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      system: QUIZ_SYSTEM,
      messages: [{ role: "user", content: prompt }],
    });

    const block = message.content[0];
    const text = block && block.type === "text" ? block.text : "";

    let cleaned = text.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }

    let parsedJson: { title: string; questions: QuizQuestion[] };
    try {
      parsedJson = JSON.parse(cleaned);
    } catch (err) {
      req.log.error({ err, text }, "Failed to parse quiz JSON");
      return res.status(500).json({ error: "Erreur de génération du quiz" });
    }

    const questions: QuizQuestion[] = parsedJson.questions.map((q, idx) => ({
      id: q.id || `q${idx + 1}`,
      question: q.question,
      choices: q.choices,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    }));

    const [created] = await db
      .insert(quizzes)
      .values({
        userId: req.user!.id,
        title: parsedJson.title || topic,
        topic,
        subject,
        difficulty,
        questions,
      })
      .returning();

    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err }, "Quiz generation error");
    res.status(500).json({ error: "Erreur de génération du quiz" });
  }
});

router.post("/:id/submit", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });

  const parsed = SubmitQuizBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });

  const [quiz] = await db
    .select()
    .from(quizzes)
    .where(and(eq(quizzes.id, id), eq(quizzes.userId, req.user!.id)));
  if (!quiz) return res.status(404).json({ error: "Not found" });

  const correctIndices = quiz.questions.map((q) => q.correctIndex);
  let score = 0;
  for (let i = 0; i < quiz.questions.length; i++) {
    if (parsed.data.answers[i] === quiz.questions[i]!.correctIndex) score++;
  }

  await db
    .update(quizzes)
    .set({ lastScore: score, lastTotal: quiz.questions.length })
    .where(eq(quizzes.id, id));

  res.json({ score, total: quiz.questions.length, correctIndices });
});

export default router;
