"use client";

import { useState } from "react";
import HandwritingCanvas from "@/components/canvas/HandwritingCanvas";
import type {
  Exercise,
  SocraticQuestion,
  VideoRecommendation,
  CorrectionFeedback,
  Formula,
} from "@/types";

interface HelpMessage {
  role: "user" | "assistant";
  text: string;
}

interface Props {
  exercise: Exercise;
  formulas: Formula[];
  video?: VideoRecommendation;
  socraticQuestions?: SocraticQuestion[];
  helpMessages?: HelpMessage[];
  onComplete: (correct: boolean) => void;
  onHelpRequest: (imageBase64: string, message: string) => Promise<string>;
  onCorrect: (imageBase64: string) => Promise<CorrectionFeedback>;
}

export default function QuizMode({
  exercise,
  formulas,
  video,
  socraticQuestions,
  helpMessages: initialHelpMessages,
  onComplete,
  onHelpRequest,
  onCorrect,
}: Props) {
  const [phase, setPhase] = useState<
    "intro" | "socratic" | "practice" | "correcting" | "feedback"
  >(socraticQuestions ? "socratic" : "practice");
  const [socraticIndex, setSocraticIndex] = useState(0);
  const [socraticAnswer, setSocraticAnswer] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  const [helpMessages, setHelpMessages] = useState<HelpMessage[]>(
    initialHelpMessages || []
  );
  const [helpInput, setHelpInput] = useState("");
  const [feedback, setFeedback] = useState<CorrectionFeedback | null>(null);
  const [canvasBase64, setCanvasBase64] = useState<string | null>(null);

  const handleCorrect = async () => {
    if (!canvasBase64) return;
    setPhase("correcting");
    const result = await onCorrect(canvasBase64);
    setFeedback(result);
    setPhase("feedback");
  };

  const handleHelpSubmit = async () => {
    if (!canvasBase64 || !helpInput.trim()) return;
    const response = await onHelpRequest(canvasBase64, helpInput);
    setHelpMessages((prev) => [
      ...prev,
      { role: "user", text: helpInput },
      { role: "assistant", text: response },
    ]);
    setHelpInput("");
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Intro / Video */}
      {phase === "intro" && video && (
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-bold">📺 Einführungsvideo</h2>
          <p className="text-slate-300 text-sm">{video.title}</p>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-4 py-2 bg-red-700 hover:bg-red-600 rounded-lg text-sm"
          >
            Auf YouTube ansehen
          </a>
          <button
            onClick={() =>
              setPhase(socraticQuestions ? "socratic" : "practice")
            }
            className="block px-4 py-2 bg-blue-600 rounded-lg text-sm"
          >
            Überspringen →{" "}
            {socraticQuestions ? "Verständnis-Check" : "Üben"}
          </button>
        </div>
      )}

      {/* Socratic */}
      {phase === "socratic" && socraticQuestions && (
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-bold">Verständnis-Check</h2>
          <p className="text-slate-300">
            {socraticQuestions[socraticIndex]?.question}
          </p>
          <textarea
            value={socraticAnswer}
            onChange={(e) => setSocraticAnswer(e.target.value)}
            placeholder="Deine Antwort..."
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm min-h-24"
            rows={4}
          />
          <button
            onClick={() => {
              if (socraticIndex < (socraticQuestions?.length || 1) - 1) {
                setSocraticIndex((i) => i + 1);
                setSocraticAnswer("");
              } else {
                setPhase("practice");
              }
            }}
            className="px-4 py-2 bg-blue-600 rounded-lg text-sm font-medium"
          >
            {socraticIndex < (socraticQuestions?.length || 1) - 1
              ? "Nächste Frage"
              : "Zum Üben"}
          </button>
        </div>
      )}

      {/* Practice */}
      {phase === "practice" && (
        <div className="space-y-6">
          <div className="bg-slate-800 rounded-xl p-6">
            <h2 className="text-lg font-bold mb-2">Aufgabe</h2>
            <p className="text-slate-200">{exercise.question}</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-slate-400">
                Deine handschriftliche Lösung
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowHelp(!showHelp)}
                  className="px-3 py-1 text-sm rounded bg-amber-600/20 text-amber-400 hover:bg-amber-600/30"
                >
                  {showHelp ? "Hilfe ausblenden" : "💡 Hilfe"}
                </button>
                <button
                  onClick={handleCorrect}
                  className="px-4 py-1 text-sm rounded bg-green-600 hover:bg-green-500 font-medium"
                >
                  Fertig → Korrektur
                </button>
              </div>
            </div>
            <HandwritingCanvas
              onExport={setCanvasBase64}
              height={400}
              className="mb-4"
            />
          </div>

          {showHelp && (
            <div className="bg-amber-950/30 border border-amber-800/50 rounded-xl p-4 space-y-3">
              <h4 className="text-amber-400 font-medium">
                Hilfe-Chat mit KI-Tutor
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {helpMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`text-sm ${
                      msg.role === "user"
                        ? "text-slate-300"
                        : "text-amber-300"
                    }`}
                  >
                    <span className="font-medium">
                      {msg.role === "user" ? "Du: " : "Tutor: "}
                    </span>
                    {msg.text}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={helpInput}
                  onChange={(e) => setHelpInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleHelpSubmit()}
                  placeholder="Ich komme bei... nicht weiter."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                />
                <button
                  onClick={handleHelpSubmit}
                  className="px-3 py-2 bg-amber-600 rounded text-sm"
                >
                  Senden
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Correcting spinner */}
      {phase === "correcting" && (
        <div className="flex items-center justify-center py-16 text-slate-400">
          <span className="animate-spin text-2xl mr-3">⏳</span>
          KI korrigiert deine Lösung...
        </div>
      )}

      {/* Feedback */}
      {phase === "feedback" && feedback && (
        <div className="space-y-6">
          <div
            className={`rounded-xl p-6 ${
              feedback.isCorrect
                ? "bg-green-900/30 border border-green-700"
                : "bg-red-900/20 border border-red-800"
            }`}
          >
            <h2 className="text-xl font-bold mb-1">
              {feedback.isCorrect
                ? "✅ Richtig gelöst!"
                : "❌ Fehler gefunden"}
            </h2>
            <p className="text-slate-400 text-sm">
              {feedback.isCorrect
                ? "Super! Die Lösung ist korrekt."
                : `${feedback.errors.length} Fehler in deiner Lösung.`}
            </p>
          </div>

          {feedback.errors.length > 0 && (
            <div className="bg-slate-800 rounded-xl p-6 space-y-3">
              <h3 className="font-bold">Fehlerdetails</h3>
              {feedback.errors.map((err, i) => (
                <div
                  key={i}
                  className="border-l-2 pl-4 py-2 border-red-500"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-xs px-2 py-0.5 rounded ${
                        err.severity === "critical"
                          ? "bg-red-600"
                          : err.severity === "notation"
                            ? "bg-amber-600"
                            : "bg-slate-600"
                      }`}
                    >
                      {err.severity === "critical"
                        ? "Kritisch"
                        : err.severity === "notation"
                          ? "Notation"
                          : "Kleinigkeit"}
                    </span>
                    {err.location && (
                      <span className="text-xs text-slate-500">
                        {err.location}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-300">{err.description}</p>
                </div>
              ))}
            </div>
          )}

          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="font-bold mb-3">✨ Musterlösung</h3>
            <div className="bg-slate-950 rounded-lg p-4 text-sm font-mono text-slate-200 whitespace-pre-wrap">
              {feedback.perfectSolution}
            </div>
          </div>

          {formulas.length > 0 && (
            <div className="bg-slate-800 rounded-xl p-6">
              <h3 className="font-bold mb-3">📐 Relevante Formeln</h3>
              <div className="space-y-2">
                {formulas.map((f) => (
                  <div key={f.id} className="text-sm">
                    <code className="text-blue-400">{f.latex}</code>
                    <span className="text-slate-500 ml-3">
                      — {f.description}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => onComplete(feedback.isCorrect)}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium"
          >
            Weiter
          </button>
        </div>
      )}
    </div>
  );
}
