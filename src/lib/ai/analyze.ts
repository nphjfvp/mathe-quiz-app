import { callLLM } from "@/lib/openrouter";
import type { AnalysisResult } from "@/types";

const ANALYZE_PROMPT = `Du bist ein Mathematik-Dozent. Analysiere den folgenden Skript-Text und extrahiere:

1. Themenbereiche — Liste aller mathematischen Themen mit Relevanz (0–1)
2. Übungsaufgaben — Alle im Text vorhandenen Aufgaben mit Fragestellung und Lösung
3. Formelsammlung — Alle relevanten Formeln mit LaTeX-Darstellung und Beschreibung

Gib das Ergebnis als JSON zurück. Schema:

{
  "topics": [
    {
      "name": "string",
      "relevance": 0.8,
      "exercises": [
        {
          "question": "string",
          "solution": "string (LaTeX)",
          "difficulty": "easy|medium|hard",
          "topic": "string"
        }
      ]
    }
  ],
  "formulas": [
    {
      "latex": "string",
      "description": "string",
      "topic": "string"
    }
  ],
  "extractedExercises": [
    {
      "question": "string",
      "solution": "string (LaTeX)",
      "difficulty": "easy|medium|hard",
      "topic": "string"
    }
  ]
}

Wichtig:
- solution IMMER in LaTeX-Syntax, auch wenn im Text anders dargestellt
- IDs weglassbar, die werden clientseitig gesetzt
- Falls keine Aufgaben im Text: leeres Array zurückgeben
- Falls keine Formeln: leeres Array zurückgeben`;

export async function analyzeDocument(text: string): Promise<AnalysisResult> {
  const raw = await callLLM(
    [
      { role: "system", content: ANALYZE_PROMPT },
      { role: "user", content: text.slice(0, 50000) },
    ],
    { jsonMode: true, temperature: 0.2, maxTokens: 8192 }
  );

  const result = JSON.parse(raw) as AnalysisResult;

  let exId = 0;
  for (const topic of result.topics || []) {
    for (const ex of topic.exercises || []) {
      if (!ex.id) ex.id = `ex-${++exId}`;
    }
  }
  for (const ex of result.extractedExercises || []) {
    if (!ex.id) ex.id = `ex-${++exId}`;
  }
  let fId = 0;
  for (const f of result.formulas || []) {
    if (!f.id) f.id = `f-${++fId}`;
  }

  return result;
}
