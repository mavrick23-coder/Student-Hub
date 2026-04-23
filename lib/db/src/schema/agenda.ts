import { boolean, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const agendaItems = pgTable("agenda_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  subject: text("subject").notNull(),
  type: text("type").notNull(),
  dueDate: timestamp("due_date", { withTimezone: true }).notNull(),
  done: boolean("done").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type AgendaItem = typeof agendaItems.$inferSelect;
