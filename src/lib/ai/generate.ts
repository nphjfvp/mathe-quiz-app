import { callLLM } from "@/lib/openrouter";
import type {
  Exercise,
  SocraticQuestion,
  VideoRecommendation,
  StudyPlanDay,
} from "@/types";

export async function generateExercises(
  topic: string,
  difficulty: "easy" | "medium" | "hard",
  count: number,
  existingExercises: string[] = []
): Promise<Exercise[]> {
  const existingText = existingExercises.length
    ? `\nBereits vorhandene Aufgaben (vermeide Duplikate):\n${existingExercises.join("\n")}`
    : "";

  const raw = await callLLM(
    [
      {
        role: "system",
        content: `Du bist ein Mathematik-Dozent. Erstelle ${count} neue Übungsaufgaben zum Thema "${topic}" auf Schwierigkeitsstufe "${difficulty}".

Gib ein JSON-Array zurück:
[{"question": "string", "solution": "string (LaTeX)", "difficulty": "${difficulty}", "topic": "${topic}"}]${existingText}`,
      },
    ],
    { jsonMode: true, temperature: 0.7, maxTokens: 4096 }
  );

  const exercises = JSON.parse(raw) as Exercise[];
  return exercises.map((ex, i) => ({
    ...ex,
    id: `gen-${Date.now()}-${i}`,
    topic: ex.topic || topic,
    difficulty: ex.difficulty || difficulty,
  }));
}

export async function generateSocraticQuestions(
  topic: string
): Promise<SocraticQuestion[]> {
  const raw = await callLLM(
    [
      {
        role: "system",
        content: `Erstelle 3–5 sokratische Fragen zum Thema "${topic}". Die Fragen sollen das Grundverständnis prüfen — vom Einfachen zum Komplexen.

Gib ein JSON-Array zurück:
[{"question": "string", "expectedPoints": ["string"]}]`,
      },
    ],
    { jsonMode: true, temperature: 0.5, maxTokens: 2048 }
  );

  return JSON.parse(raw) as SocraticQuestion[];
}

export async function recommendVideo(
  topic: string
): Promise<VideoRecommendation> {
  const raw = await callLLM(
    [
      {
        role: "system",
        content: `Empfiehl EIN YouTube-Video zum Mathematik-Thema "${topic}" (deutschsprachig bevorzugt). Gib eine konkrete URL an, die mit hoher Wahrscheinlichkeit existiert (z.B. von bekannten Kanälen wie "Mathe by Daniel Jung", "Lehrerschmidt", "MathemaTrick").

Gib JSON zurück:
{"title": "string", "url": "https://www.youtube.com/watch?v=...", "thumbnailUrl": "https://img.youtube.com/vi/VIDEO_ID/maxresdefault.jpg"}

Die VIDEO_ID aus der URL extrahieren und in thumbnailUrl einsetzen.`,
      },
    ],
    { jsonMode: true, temperature: 0.3, maxTokens: 1024 }
  );

  return JSON.parse(raw) as VideoRecommendation;
}

export async function generateStudyPlan(
  topics: string[],
  examDate: string
): Promise<StudyPlanDay[]> {
  const daysUntilExam = Math.ceil(
    (new Date(examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const raw = await callLLM(
    [
      {
        role: "system",
        content: `Erstelle einen Lernplan für eine Mathematik-Klausur.
Themen: ${topics.join(", ")}
Tage bis zur Klausur: ${daysUntilExam}

Nutze Spaced Repetition: neue Themen früh, Wiederholungen in zunehmenden Abständen.

Gib ein JSON-Array zurück mit einem Eintrag pro Lerntag:
[{"date": "YYYY-MM-DD", "topic": "string", "type": "new|review|exam-prep"}]`,
      },
    ],
    { jsonMode: true, temperature: 0.4, maxTokens: 4096 }
  );

  return JSON.parse(raw) as StudyPlanDay[];
}
