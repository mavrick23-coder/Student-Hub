import type { Request, Response, NextFunction } from "express";
import { db, messages, quizzes, conversations } from "@workspace/db";
import { and, eq, gte, sql } from "drizzle-orm";

export const FREE_DAILY_MESSAGES = 10;
export const FREE_DAILY_QUIZZES = 2;
export const FREE_QUIZ_QUESTIONS = 5;

function startOfDayUtc(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export async function countMessagesToday(userId: number): Promise<number> {
  const result = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(messages)
    .innerJoin(conversations, eq(messages.conversationId, conversations.id))
    .where(
      and(
        eq(conversations.userId, userId),
        eq(messages.role, "user"),
        gte(messages.createdAt, startOfDayUtc()),
      ),
    );
  return Number(result[0]?.count ?? 0);
}

export async function countQuizzesToday(userId: number): Promise<number> {
  const result = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(quizzes)
    .where(and(eq(quizzes.userId, userId), gte(quizzes.createdAt, startOfDayUtc())));
  return Number(result[0]?.count ?? 0);
}

export async function enforceMessageLimit(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return res.status(401).json({ error: "Non authentifié" });
  if (req.user.plan === "premium") return next();
  const count = await countMessagesToday(req.user.id);
  if (count >= FREE_DAILY_MESSAGES) {
    return res.status(402).json({
      error: "Limite quotidienne atteinte",
      detail: `Tu as atteint ta limite de ${FREE_DAILY_MESSAGES} messages aujourd'hui. Passe à Premium pour discuter sans limite.`,
      code: "limit_messages",
    });
  }
  next();
}

export async function enforceQuizLimit(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return res.status(401).json({ error: "Non authentifié" });
  if (req.user.plan === "premium") return next();
  const count = await countQuizzesToday(req.user.id);
  if (count >= FREE_DAILY_QUIZZES) {
    return res.status(402).json({
      error: "Limite quotidienne atteinte",
      detail: `Tu as atteint ta limite de ${FREE_DAILY_QUIZZES} quiz par jour. Passe à Premium pour des quiz illimités.`,
      code: "limit_quizzes",
    });
  }
  next();
}
