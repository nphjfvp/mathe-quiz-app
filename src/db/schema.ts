import {
  sqliteTable,
  text,
  integer,
  real,
} from "drizzle-orm/sqlite-core";

export const documents = sqliteTable("documents", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  fileType: text("file_type", {
    enum: ["pdf", "docx", "image", "ppt"],
  }).notNull(),
  uploadedAt: text("uploaded_at").notNull(),
  status: text("status", {
    enum: ["pending", "analyzing", "done", "error"],
  }).notNull(),
  rawText: text("raw_text"),
});

export const topics = sqliteTable("topics", {
  id: text("id").primaryKey(),
  documentId: text("document_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  relevance: real("relevance").notNull(),
});

export const exercises = sqliteTable("exercises", {
  id: text("id").primaryKey(),
  topicId: text("topic_id").references(() => topics.id, {
    onDelete: "cascade",
  }),
  question: text("question").notNull(),
  solution: text("solution").notNull(),
  difficulty: text("difficulty", {
    enum: ["easy", "medium", "hard"],
  }).notNull(),
  topic: text("topic").notNull(),
  isGenerated: integer("is_generated", { mode: "boolean" }).default(false),
});

export const formulas = sqliteTable("formulas", {
  id: text("id").primaryKey(),
  documentId: text("document_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  latex: text("latex").notNull(),
  description: text("description").notNull(),
  topic: text("topic").notNull(),
});

export const exams = sqliteTable("exams", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  documentIds: text("document_ids").notNull(),
  date: text("date").notNull(),
  topics: text("topics").notNull(),
});

export const studyPlanDays = sqliteTable("study_plan_days", {
  id: text("id").primaryKey(),
  examId: text("exam_id")
    .notNull()
    .references(() => exams.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  topic: text("topic").notNull(),
  type: text("type", { enum: ["new", "review", "exam-prep"] }).notNull(),
});

export const srCards = sqliteTable("sr_cards", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  exerciseId: text("exercise_id").notNull(),
  topic: text("topic").notNull(),
  difficulty: text("difficulty", {
    enum: ["easy", "medium", "hard"],
  }).notNull(),
  nextReview: text("next_review").notNull(),
  interval: integer("interval").notNull().default(0),
  ease: real("ease").notNull().default(2.5),
  repetitions: integer("repetitions").notNull().default(0),
});

export const socraticQuestions = sqliteTable("socratic_questions", {
  id: text("id").primaryKey(),
  topicId: text("topic_id")
    .notNull()
    .references(() => topics.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  expectedPoints: text("expected_points").notNull(),
});
