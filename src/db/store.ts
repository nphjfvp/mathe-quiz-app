import { db } from "./index";
import {
  documents,
  topics,
  exercises,
  formulas,
  exams,
  studyPlanDays,
  srCards,
} from "./schema";
import { eq } from "drizzle-orm";
import type {
  Document,
  AnalyzedTopic,
  Exercise,
  Formula,
  Exam,
  StudyPlanDay,
  SpacedRepetitionCard,
} from "@/types";

// --- Documents ---
export function saveDocument(
  doc: Document,
  userId: string,
  rawText?: string
) {
  db.insert(documents)
    .values({
      id: doc.id,
      userId,
      title: doc.title,
      fileType: doc.fileType,
      uploadedAt: doc.uploadedAt,
      status: doc.status,
      rawText: rawText || null,
    })
    .run();
  return doc;
}

export function getUserDocuments(userId: string): Document[] {
  return db
    .select()
    .from(documents)
    .where(eq(documents.userId, userId))
    .all()
    .map((d) => ({
      id: d.id,
      title: d.title,
      fileType: d.fileType as Document["fileType"],
      uploadedAt: d.uploadedAt,
      status: d.status as Document["status"],
    }));
}

// --- Topics + Exercises ---
export function saveTopics(docId: string, tpc: AnalyzedTopic[]) {
  for (const t of tpc) {
    const topicId = `topic-${t.name}-${docId}`;
    db.insert(topics)
      .values({
        id: topicId,
        documentId: docId,
        name: t.name,
        relevance: t.relevance,
      })
      .run();

    for (const ex of t.exercises) {
      db.insert(exercises)
        .values({
          id: ex.id,
          topicId: topicId,
          question: ex.question,
          solution: ex.solution,
          difficulty: ex.difficulty,
          topic: ex.topic || t.name,
          isGenerated: false,
        })
        .run();
    }
  }
}

export function getAllExercises(): Exercise[] {
  return db
    .select()
    .from(exercises)
    .all()
    .map(rowToExercise);
}

export function getExercisesByTopic(topic: string): Exercise[] {
  return db
    .select()
    .from(exercises)
    .where(eq(exercises.topic, topic))
    .all()
    .map(rowToExercise);
}

export function insertExercises(exs: Exercise[]) {
  for (const ex of exs) {
    try {
      db.insert(exercises)
        .values({
          id: ex.id,
          topicId: null,
          question: ex.question,
          solution: ex.solution,
          difficulty: ex.difficulty,
          topic: ex.topic,
          isGenerated: true,
        })
        .run();
    } catch {
      // Skip duplicates
    }
  }
}

// --- Formulas ---
export function saveFormulas(docId: string, fms: Formula[]) {
  for (const f of fms) {
    db.insert(formulas)
      .values({
        id: f.id,
        documentId: docId,
        latex: f.latex,
        description: f.description,
        topic: f.topic,
      })
      .run();
  }
}

export function getFormulasByTopic(topic: string): Formula[] {
  return db
    .select()
    .from(formulas)
    .where(eq(formulas.topic, topic))
    .all()
    .map((f) => ({
      id: f.id,
      latex: f.latex,
      description: f.description,
      topic: f.topic,
    }));
}

// --- Exams ---
export function createExam(exam: Exam, userId: string) {
  db.insert(exams)
    .values({
      id: exam.id,
      userId,
      title: exam.title,
      documentIds: JSON.stringify(exam.documentIds),
      date: exam.date,
      topics: JSON.stringify(exam.topics),
    })
    .run();
  return exam;
}

export function getUserExams(userId: string): Exam[] {
  return db
    .select()
    .from(exams)
    .where(eq(exams.userId, userId))
    .all()
    .map((e) => ({
      id: e.id,
      title: e.title,
      documentIds: JSON.parse(e.documentIds),
      date: e.date,
      topics: JSON.parse(e.topics),
    }));
}

// --- Study Plan ---
export function saveStudyPlan(examId: string, days: StudyPlanDay[]) {
  db.delete(studyPlanDays)
    .where(eq(studyPlanDays.examId, examId))
    .run();
  for (const day of days) {
    db.insert(studyPlanDays)
      .values({
        id: `${examId}-${day.date}`,
        examId,
        date: day.date,
        topic: day.topic,
        type: day.type,
      })
      .run();
  }
}

export function getStudyPlan(examId: string): StudyPlanDay[] {
  return db
    .select()
    .from(studyPlanDays)
    .where(eq(studyPlanDays.examId, examId))
    .all()
    .map((d) => ({
      date: d.date,
      topic: d.topic,
      exercises: [],
      type: d.type as StudyPlanDay["type"],
    }));
}

// --- SR Cards ---
export function getUserSRCards(userId: string): SpacedRepetitionCard[] {
  return db
    .select()
    .from(srCards)
    .where(eq(srCards.userId, userId))
    .all()
    .map((c) => ({
      exerciseId: c.exerciseId,
      topic: c.topic,
      difficulty: c.difficulty as SpacedRepetitionCard["difficulty"],
      nextReview: c.nextReview,
      interval: c.interval,
      ease: c.ease,
      repetitions: c.repetitions,
    }));
}

export function upsertSRCard(card: SpacedRepetitionCard, userId: string) {
  const id = `${userId}-${card.exerciseId}`;
  const existing = db
    .select()
    .from(srCards)
    .where(eq(srCards.id, id))
    .get();

  if (existing) {
    db.update(srCards)
      .set({
        nextReview: card.nextReview,
        interval: card.interval,
        ease: card.ease,
        repetitions: card.repetitions,
      })
      .where(eq(srCards.id, id))
      .run();
  } else {
    db.insert(srCards)
      .values({
        id,
        userId,
        exerciseId: card.exerciseId,
        topic: card.topic,
        difficulty: card.difficulty,
        nextReview: card.nextReview,
        interval: card.interval,
        ease: card.ease,
        repetitions: card.repetitions,
      })
      .run();
  }
}

// --- Helpers ---
function rowToExercise(row: {
  id: string;
  question: string;
  solution: string;
  difficulty: string;
  topic: string;
}): Exercise {
  return {
    id: row.id,
    question: row.question,
    solution: row.solution,
    difficulty: row.difficulty as Exercise["difficulty"],
    topic: row.topic,
  };
}
