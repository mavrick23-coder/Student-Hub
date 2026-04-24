import { integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users";

export type QuizQuestion = {
  id: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
};

export const quizzes = pgTable("quizzes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  topic: text("topic").notNull(),
  subject: text("subject").notNull(),
  difficulty: text("difficulty").notNull(),
  questions: jsonb("questions").$type<QuizQuestion[]>().notNull(),
  lastScore: integer("last_score"),
  lastTotal: integer("last_total"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Quiz = typeof quizzes.$inferSelect;
