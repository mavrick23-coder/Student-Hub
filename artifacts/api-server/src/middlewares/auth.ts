import type { Request, Response, NextFunction } from "express";
import { db, users, type User } from "@workspace/db";
import { eq } from "drizzle-orm";
import { parseSessionCookie, verifySessionToken } from "../lib/auth";

const PREMIUM_WHITELIST = new Set<string>(["mparent29@outlook.com"]);

export function isWhitelistedPremium(email: string): boolean {
  return PREMIUM_WHITELIST.has(email.trim().toLowerCase());
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export async function attachUser(req: Request, _res: Response, next: NextFunction) {
  const token = parseSessionCookie(req.headers.cookie);
  if (!token) return next();
  const userId = verifySessionToken(token);
  if (!userId) return next();
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (user) {
    req.user = isWhitelistedPremium(user.email) ? { ...user, plan: "premium" } : user;
  }
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return res.status(401).json({ error: "Non authentifié" });
  next();
}
