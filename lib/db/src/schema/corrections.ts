import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const corrections = pgTable("corrections", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  prompt: text("prompt"),
  sourceUrl: text("source_url"),
  imageUrl: text("image_url"),
  answer: text("answer").notNull(),
  subject: text("subject"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Correction = typeof corrections.$inferSelect;
