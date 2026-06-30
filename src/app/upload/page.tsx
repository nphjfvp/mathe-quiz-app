"use client";

import { useState, useCallback } from "react";
import UploadZone from "@/components/upload/UploadZone";
import type { Document, AnalysisResult, Exercise, Formula } from "@/types";

export default function UploadPage() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = useCallback((newDocs: Document[]) => {
    setDocs((prev) => [...prev, ...newDocs]);
    setError(null);
  }, []);

  const analyze = async () => {
    if (docs.length === 0) return;
    setAnalyzing(true);
    setError(null);

    try {
      const combinedText = docs
        .map(
          (d) =>
            `[Dokument: ${d.title}]\n(Inhalt aus ${d.fileType.toUpperCase()} — Platzhalter für Demo. Produktion: pdf.js / mammoth.js / tesseract.js)`
        )
        .join("\n\n---\n\n");

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: combinedText }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Analyse fehlgeschlagen");
      }

      const result: AnalysisResult = await res.json();
      setResults((prev) => [...prev, result]);
      setDocs((prev) => prev.map((d) => ({ ...d, status: "done" as const })));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unbekannter Fehler"
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const allExercises: Exercise[] = results.flatMap((r) => [
    ...r.extractedExercises,
    ...r.topics.flatMap((t) => t.exercises),
  ]);
  const allFormulas: Formula[] = results.flatMap((r) => r.formulas);
  const allTopics = results.flatMap((r) => r.topics);

  const saveToStorage = () => {
    localStorage.setItem("exercises", JSON.stringify(allExercises));
    localStorage.setItem("formulas", JSON.stringify(allFormulas));
    localStorage.setItem("topics", JSON.stringify(allTopics));
    window.location.href = "/learn";
  };

  return (
    <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Skripte hochladen</h1>
        <p className="text-slate-400 mt-1">
          Lade deine Vorlesungsskripte hoch und lass sie von der KI analysieren.
        </p>
      </div>

      <UploadZone onUpload={handleUpload} isAnalyzing={analyzing} />

      {error && (
        <div className="bg-red-900/30 border border-red-700 rounded-xl p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {docs.length > 0 && !analyzing && (
        <button
          onClick={analyze}
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition-colors"
        >
          🧠 Skripte analysieren ({docs.length} Dateien)
        </button>
      )}

      {results.length > 0 && (
        <div className="space-y-6">
          {allTopics.length > 0 && (
            <div className="bg-slate-800 rounded-xl p-6">
              <h2 className="text-xl font-bold mb-3">
                📚 {allTopics.length} Themen erkannt
              </h2>
              <div className="flex flex-wrap gap-2">
                {allTopics.map((t) => (
                  <span
                    key={t.name}
                    className="px-3 py-1.5 bg-slate-700 rounded-full text-sm"
                  >
                    {t.name}
                    <span className="text-slate-400 ml-1">
                      ({t.exercises.length} Aufgaben)
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {allFormulas.length > 0 && (
            <div className="bg-slate-800 rounded-xl p-6">
              <h2 className="text-xl font-bold mb-3">
                📐 {allFormulas.length} Formeln extrahiert
              </h2>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {allFormulas.slice(0, 20).map((f) => (
                  <div key={f.id} className="text-sm">
                    <code className="text-blue-400">{f.latex}</code>
                    <span className="text-slate-500 ml-3">{f.description}</span>
                  </div>
                ))}
                {allFormulas.length > 20 && (
                  <p className="text-slate-500 text-sm">
                    ... und {allFormulas.length - 20} weitere
                  </p>
                )}
              </div>
            </div>
          )}

          <button
            onClick={saveToStorage}
            className="w-full py-3 bg-green-600 hover:bg-green-500 rounded-xl font-medium transition-colors"
          >
            🚀 Zum Lernmodus ({allExercises.length} Aufgaben verfügbar)
          </button>
        </div>
      )}
    </main>
  );
}
