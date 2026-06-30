import { callLLM } from "@/lib/openrouter";
import type { CorrectionFeedback } from "@/types";

export async function correctHandwrittenSolution(
  exerciseQuestion: string,
  expectedSolution: string,
  handwrittenImageBase64: string,
  imageMimeType = "image/png"
): Promise<CorrectionFeedback> {
  const raw = await callLLM(
    [
      {
        role: "system",
        content: `Du korrigierst handschriftliche Mathematik-Lösungen. Deine Aufgabe:

1. Analysiere das Bild der handschriftlichen Lösung
2. Vergleiche mit der Musterlösung
3. Finde ALLE Fehler — auch kleine (Notation, vergessene Klammern, Vorzeichenfehler, Einheiten)
4. Erstelle eine perfekte Musterlösung in LaTeX

Gib JSON zurück:
{
  "isCorrect": false,
  "errors": [
    {
      "severity": "critical|notation|minor",
      "description": "string — WAS ist falsch und WARUM",
      "location": "string — WO auf dem Blatt (z.B. '3. Zeile, rechte Seite')"
    }
  ],
  "perfectSolution": "string — vollständiger LaTeX-Lösungsweg"
}

Wichtig:
- Bei mehreren Fehlern: jeden einzeln aufführen
- perfectSolution: vollständiger, sauberer LaTeX-Code (mit \\begin{aligned} etc.)
- Bei korrekter Lösung: isCorrect=true, leeres errors-Array
- Keine Punkte abziehen für unsaubere Schrift — nur fachlich-mathematische Fehler`,
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Aufgabe:\n${exerciseQuestion}\n\nErwartete Lösung:\n${expectedSolution}\n\nHandschriftliche Lösung des Studenten:`,
          },
          {
            type: "image_url",
            image_url: {
              url: `data:${imageMimeType};base64,${handwrittenImageBase64}`,
            },
          },
        ],
      },
    ],
    { jsonMode: true, temperature: 0.2, maxTokens: 4096 }
  );

  return JSON.parse(raw) as CorrectionFeedback;
}

export async function getHelpResponse(
  exerciseQuestion: string,
  expectedSolution: string,
  handwrittenImageBase64: string,
  userMessage: string,
  imageMimeType = "image/png"
): Promise<string> {
  return callLLM(
    [
      {
        role: "system",
        content: `Du bist ein geduldiger Mathematik-Tutor. Ein Student braucht Hilfe bei einer Aufgabe.
Sieh dir seinen handschriftlichen Lösungsversuch an und hilf ihm weiter — aber gib NICHT die komplette Lösung vor.
Gib einen Hinweis oder stelle eine leitende Frage, die ihm hilft, selbst weiterzukommen.

Aufgabe: ${exerciseQuestion}
Erwartete Lösung (als Referenz für dich): ${expectedSolution}`,
      },
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: { url: `data:${imageMimeType};base64,${handwrittenImageBase64}` },
          },
          {
            type: "text",
            text: userMessage || "Ich komme hier nicht weiter. Kannst du mir helfen?",
          },
        ],
      },
    ],
    { temperature: 0.5, maxTokens: 2048 }
  );
}
