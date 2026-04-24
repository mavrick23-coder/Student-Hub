import { Router, type IRouter } from "express";
import { db, users } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  buildSessionCookie,
  clearSessionCookie,
  createSessionToken,
  hashPassword,
  verifyPassword,
} from "../lib/auth";
import { requireAuth, isWhitelistedPremium } from "../middlewares/auth";
import {
  FREE_DAILY_MESSAGES,
  FREE_DAILY_QUIZZES,
  FREE_QUIZ_QUESTIONS,
  countMessagesToday,
  countQuizzesToday,
} from "../middlewares/limits";

const router: IRouter = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseSignup(
  body: unknown,
): { ok: true; data: { email: string; password: string; name: string } } | { ok: false } {
  if (!body || typeof body !== "object") return { ok: false };
  const b = body as Record<string, unknown>;
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const password = typeof b.password === "string" ? b.password : "";
  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (!EMAIL_RE.test(email) || password.length < 6 || name.length === 0 || name.length > 80) {
    return { ok: false };
  }
  return { ok: true, data: { email, password, name } };
}

function parseLogin(
  body: unknown,
): { ok: true; data: { email: string; password: string } } | { ok: false } {
  if (!body || typeof body !== "object") return { ok: false };
  const b = body as Record<string, unknown>;
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const password = typeof b.password === "string" ? b.password : "";
  if (!EMAIL_RE.test(email) || password.length === 0) return { ok: false };
  return { ok: true, data: { email, password } };
}

function isSecure(req: import("express").Request): boolean {
  return (
    req.secure ||
    req.headers["x-forwarded-proto"] === "https" ||
    String(req.headers.host ?? "").endsWith(".replit.app") ||
    String(req.headers.host ?? "").endsWith(".replit.dev")
  );
}

function safeUser(u: typeof users.$inferSelect) {
  const plan = isWhitelistedPremium(u.email) ? "premium" : u.plan;
  return { id: u.id, email: u.email, name: u.name, plan };
}

router.post("/signup", async (req, res) => {
  const parsed = parseSignup(req.body);
  if (!parsed.ok) return res.status(400).json({ error: "Email ou mot de passe invalide (min. 6 caractères)." });
  const { email, password, name } = parsed.data;
  const [existing] = await db.select().from(users).where(eq(users.email, email));
  if (existing) return res.status(409).json({ error: "Cet email est déjà utilisé." });
  const passwordHash = hashPassword(password);
  const [created] = await db
    .insert(users)
    .values({ email, name, passwordHash, plan: "free" })
    .returning();
  if (!created) return res.status(500).json({ error: "Erreur de création du compte." });
  const token = createSessionToken(created.id);
  res.setHeader("Set-Cookie", buildSessionCookie(token, isSecure(req)));
  res.status(201).json(safeUser(created));
});

router.post("/login", async (req, res) => {
  const parsed = parseLogin(req.body);
  if (!parsed.ok) return res.status(400).json({ error: "Email ou mot de passe invalide." });
  const { email, password } = parsed.data;
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: "Email ou mot de passe incorrect." });
  }
  const token = createSessionToken(user.id);
  res.setHeader("Set-Cookie", buildSessionCookie(token, isSecure(req)));
  res.json(safeUser(user));
});

router.post("/logout", (req, res) => {
  res.setHeader("Set-Cookie", clearSessionCookie(isSecure(req)));
  res.status(204).end();
});

router.get("/me", async (req, res) => {
  if (!req.user) return res.status(200).json(null);
  const messagesToday = await countMessagesToday(req.user.id);
  const quizzesToday = await countQuizzesToday(req.user.id);
  const isPremium = req.user.plan === "premium";
  res.json({
    ...safeUser(req.user),
    usage: {
      messagesToday,
      quizzesToday,
      maxMessages: isPremium ? null : FREE_DAILY_MESSAGES,
      maxQuizzes: isPremium ? null : FREE_DAILY_QUIZZES,
      maxQuestionsPerQuiz: isPremium ? null : FREE_QUIZ_QUESTIONS,
    },
  });
});

router.post("/upgrade", requireAuth, async (req, res) => {
  await db.update(users).set({ plan: "premium" }).where(eq(users.id, req.user!.id));
  const [updated] = await db.select().from(users).where(eq(users.id, req.user!.id));
  if (!updated) return res.status(500).json({ error: "Erreur" });
  res.json(safeUser(updated));
});

router.post("/downgrade", requireAuth, async (req, res) => {
  await db.update(users).set({ plan: "free" }).where(eq(users.id, req.user!.id));
  const [updated] = await db.select().from(users).where(eq(users.id, req.user!.id));
  if (!updated) return res.status(500).json({ error: "Erreur" });
  res.json(safeUser(updated));
});

export default router;
