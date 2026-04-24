import { Router, type IRouter } from "express";
import { db, agendaItems } from "@workspace/db";
import { and, asc, eq, gte, lte } from "drizzle-orm";
import { CreateAgendaItemBody, UpdateAgendaItemBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const rows = await db
    .select()
    .from(agendaItems)
    .where(eq(agendaItems.userId, req.user!.id))
    .orderBy(asc(agendaItems.dueDate));
  res.json(rows);
});

router.get("/upcoming", async (req, res) => {
  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const rows = await db
    .select()
    .from(agendaItems)
    .where(
      and(
        eq(agendaItems.userId, req.user!.id),
        eq(agendaItems.done, false),
        gte(agendaItems.dueDate, now),
        lte(agendaItems.dueDate, in7Days),
      ),
    )
    .orderBy(asc(agendaItems.dueDate));
  res.json(rows);
});

router.post("/", async (req, res) => {
  const parsed = CreateAgendaItemBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.error({ errors: parsed.error.issues }, "Invalid agenda body");
    return res.status(400).json({ error: "Invalid body" });
  }
  const { title, description, subject, type, dueDate } = parsed.data;
  const [created] = await db
    .insert(agendaItems)
    .values({
      userId: req.user!.id,
      title,
      description: description ?? null,
      subject,
      type,
      dueDate: dueDate instanceof Date ? dueDate : new Date(dueDate),
    })
    .returning();
  res.status(201).json(created);
});

router.patch("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });

  const parsed = UpdateAgendaItemBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });

  const data = parsed.data;
  const update: Record<string, unknown> = {};
  if (data.title !== undefined) update.title = data.title;
  if (data.description !== undefined) update.description = data.description;
  if (data.subject !== undefined) update.subject = data.subject;
  if (data.type !== undefined) update.type = data.type;
  if (data.dueDate !== undefined) {
    update.dueDate = data.dueDate instanceof Date ? data.dueDate : new Date(data.dueDate);
  }
  if (data.done !== undefined) update.done = data.done;

  const [updated] = await db
    .update(agendaItems)
    .set(update)
    .where(and(eq(agendaItems.id, id), eq(agendaItems.userId, req.user!.id)))
    .returning();
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  await db
    .delete(agendaItems)
    .where(and(eq(agendaItems.id, id), eq(agendaItems.userId, req.user!.id)));
  res.status(204).end();
});

export default router;
