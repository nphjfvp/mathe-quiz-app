"use client";

import { useState } from "react";
import type { Document, Exam, StudyPlanDay } from "@/types";

interface Props {
  documents: Document[];
  onCreateExam: (
    title: string,
    docIds: string[],
    date: string,
    topics: string[]
  ) => Promise<Exam>;
  onGeneratePlan: (
    examId: string,
    topics: string[],
    examDate: string
  ) => Promise<StudyPlanDay[]>;
}

export default function ExamBuilder({
  documents,
  onCreateExam,
  onGeneratePlan,
}: Props) {
  const [title, setTitle] = useState("");
  const [selectedDocs, setSelectedDocs] = useState<Set<string>>(new Set());
  const [examDate, setExamDate] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [topicInput, setTopicInput] = useState("");
  const [exam, setExam] = useState<Exam | null>(null);
  const [plan, setPlan] = useState<StudyPlanDay[] | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleDoc = (id: string) => {
    setSelectedDocs((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const addTopic = () => {
    if (topicInput.trim() && !topics.includes(topicInput.trim())) {
      setTopics((prev) => [...prev, topicInput.trim()]);
      setTopicInput("");
    }
  };

  const create = async () => {
    if (!title || selectedDocs.size === 0 || !examDate) return;
    setLoading(true);
    const e = await onCreateExam(
      title,
      Array.from(selectedDocs),
      examDate,
      topics
    );
    setExam(e);
    const p = await onGeneratePlan(e.id, topics, examDate);
    setPlan(p);
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      {!exam && (
        <div className="bg-slate-800 rounded-xl p-6 space-y-6">
          <h2 className="text-xl font-bold">Neue Klausur erstellen</h2>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Titel</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z.B. Analysis 1 — Zwischenklausur"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Skripte ({selectedDocs.size} gewählt)
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {documents.map((doc) => (
                <label
                  key={doc.id}
                  className="flex items-center gap-3 px-4 py-3 bg-slate-900 rounded-lg cursor-pointer hover:bg-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={selectedDocs.has(doc.id)}
                    onChange={() => toggleDoc(doc.id)}
                    className="rounded"
                  />
                  <div>
                    <p className="text-sm font-medium">{doc.title}</p>
                    <p className="text-xs text-slate-500">{doc.fileType}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Klausurdatum
            </label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Themen</label>
            <div className="flex gap-2 mb-2">
              <input
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTopic()}
                placeholder="z.B. Differentialgleichungen"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm"
              />
              <button
                onClick={addTopic}
                className="px-4 py-2 bg-slate-700 rounded-lg text-sm"
              >
                +
              </button>
            </div>
            {topics.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {topics.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 bg-slate-700 rounded-full text-sm flex items-center gap-2"
                  >
                    {t}
                    <button
                      onClick={() =>
                        setTopics((prev) => prev.filter((x) => x !== t))
                      }
                      className="text-slate-400 hover:text-red-400"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={create}
            disabled={
              !title || selectedDocs.size === 0 || !examDate || loading
            }
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-medium transition-colors"
          >
            {loading
              ? "⏳ Generiere Lernplan..."
              : "Klausur erstellen & Lernplan generieren"}
          </button>
        </div>
      )}

      {plan && exam && (
        <div className="space-y-6">
          <div className="bg-green-900/20 border border-green-700/50 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-1">✅ {exam.title}</h2>
            <p className="text-slate-400 text-sm">
              Klausurdatum:{" "}
              {new Date(exam.date).toLocaleDateString("de-DE")}
              {" · "}
              {Math.ceil(
                (new Date(exam.date).getTime() - Date.now()) /
                  (1000 * 60 * 60 * 24)
              )}{" "}
              Tage verbleibend
            </p>
          </div>

          <div className="bg-slate-800 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">
              📅 Lernplan ({plan.length} Tage)
            </h2>
            <div className="space-y-2">
              {plan.map((day) => (
                <div
                  key={day.date}
                  className="flex items-center gap-4 px-4 py-3 bg-slate-900 rounded-lg"
                >
                  <span className="text-sm text-slate-400 w-28">
                    {new Date(day.date).toLocaleDateString("de-DE", {
                      weekday: "short",
                      day: "2-digit",
                      month: "2-digit",
                    })}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded ${
                      day.type === "new"
                        ? "bg-blue-600/30 text-blue-300"
                        : day.type === "review"
                          ? "bg-amber-600/30 text-amber-300"
                          : "bg-green-600/30 text-green-300"
                    }`}
                  >
                    {day.type === "new"
                      ? "Neu"
                      : day.type === "review"
                        ? "Wiederholung"
                        : "Prüfungsvorbereitung"}
                  </span>
                  <span className="text-sm font-medium">{day.topic}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => {
              setExam(null);
              setPlan(null);
              setTitle("");
              setSelectedDocs(new Set());
              setExamDate("");
              setTopics([]);
            }}
            className="w-full py-2 text-sm text-slate-400 hover:text-white"
          >
            Neue Klausur planen
          </button>
        </div>
      )}
    </div>
  );
}
