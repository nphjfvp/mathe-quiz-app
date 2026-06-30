// --- Dokumente & Upload ---
export interface Document {
  id: string;
  title: string;
  fileType: "pdf" | "docx" | "image" | "ppt";
  uploadedAt: string;
  status: "pending" | "analyzing" | "done" | "error";
}

// --- KI-Analyse ---
export interface AnalyzedTopic {
  name: string;
  relevance: number; // 0–1
  exercises: Exercise[];
}

export interface Exercise {
  id: string;
  question: string;
  solution: string; // LaTeX
  difficulty: "easy" | "medium" | "hard";
  topic: string;
}

export interface Formula {
  id: string;
  latex: string;
  description: string;
  topic: string;
}

export interface AnalysisResult {
  topics: AnalyzedTopic[];
  formulas: Formula[];
  extractedExercises: Exercise[];
}

// --- Klausur ---
export interface Exam {
  id: string;
  title: string;
  documentIds: string[];
  date: string; // ISO
  topics: string[];
}

export interface StudyPlanDay {
  date: string;
  topic: string;
  exercises: Exercise[];
  type: "new" | "review" | "exam-prep";
}

// --- Lernmodus ---
export interface SocraticQuestion {
  question: string;
  expectedPoints: string[]; // Schlüsselpunkte die User nennen soll
}

export interface VideoRecommendation {
  title: string;
  url: string;
  thumbnailUrl: string;
}

// --- Handschrift-Korrektur ---
export interface CorrectionFeedback {
  isCorrect: boolean;
  errors: CorrectionError[];
  perfectSolution: string; // LaTeX
  relevantFormulas: Formula[];
}

export interface CorrectionError {
  severity: "critical" | "notation" | "minor";
  description: string;
  location?: string; // Beschreibung wo auf dem Canvas
}

// --- Spaced Repetition ---
export interface SpacedRepetitionCard {
  exerciseId: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  nextReview: string; // ISO date
  interval: number; // days
  ease: number; // SM-2 ease factor
  repetitions: number;
}
