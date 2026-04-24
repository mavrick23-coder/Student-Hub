import { Router, type IRouter } from "express";
import { db, agendaItems, quizzes, conversations } from "@workspace/db";
import { and, asc, eq, gte, lte, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard", async (req, res) => {
  const userId = req.user!.id;
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const upcoming = await db
    .select()
    .from(agendaItems)
    .where(
      and(
        eq(agendaItems.userId, userId),
        eq(agendaItems.done, false),
        gte(agendaItems.dueDate, now),
        lte(agendaItems.dueDate, in7Days),
      ),
    )
    .orderBy(asc(agendaItems.dueDate));

  const examsThisWeek = upcoming.filter((i) => i.type === "examen").length;
  const homeworkDueToday = upcoming.filter(
    (i) => i.type === "devoir" && i.dueDate >= startOfDay && i.dueDate <= endOfDay,
  ).length;

  const allQuizzes = await db.select().from(quizzes).where(eq(quizzes.userId, userId));
  const taken = allQuizzes.filter((q) => q.lastTotal !== null && q.lastTotal > 0);
  const averageScore =
    taken.length > 0
      ? Math.round(
          (taken.reduce(
            (acc, q) => acc + ((q.lastScore ?? 0) / (q.lastTotal ?? 1)) * 100,
            0,
          ) /
            taken.length),
        )
      : 0;

  const conversationsCount = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(conversations)
    .where(eq(conversations.userId, userId));

  const subjectCountsRaw = await db
    .select({
      subject: agendaItems.subject,
      count: sql<number>`count(*)::int`,
    })
    .from(agendaItems)
    .where(eq(agendaItems.userId, userId))
    .groupBy(agendaItems.subject);

  res.json({
    upcomingCount: upcoming.length,
    examsThisWeek,
    homeworkDueToday,
    quizzesTaken: taken.length,
    averageScore,
    conversationsCount: conversationsCount[0]?.count ?? 0,
    nextItem: upcoming[0] ?? null,
    subjectBreakdown: subjectCountsRaw,
  });
});

export default router;
