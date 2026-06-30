"use client";

import { useState, useEffect } from "react";
import QuizMode from "@/components/quiz/QuizMode";
import type {
  Exercise,
  Formula,
  AnalyzedTopic,
  CorrectionFeedback,
  SpacedRepetitionCard,
} from "@/types";
import {
  createCard,
  scheduleReview,
  getDueCards,
  topicMastery,
  type Rating,
} from "@/lib/spaced-repetition/scheduler";

interface LearningState {
  topics: AnalyzedTopic[];
  formulas: Formula[];
  exercises: Exercise[];
  srCards: SpacedRepetitionCard[];
}

export default function LearnPage() {
  const [state, setState] = useState<LearningState | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [dueCards, setDueCards] = useState<SpacedRepetitionCard[]>([]);

  useEffect(() => {
    const exercises = JSON.parse(
      localStorage.getItem("exercises") || "[]"
    ) as Exercise[];
    const formulas = JSON.parse(
      localStorage.getItem("formulas") || "[]"
    ) as Formula[];
    const topics = JSON.parse(
      localStorage.getItem("topics") || "[]"
    ) as AnalyzedTopic[];
    const srCards = JSON.parse(
      localStorage.getItem("srCards") || "[]"
    ) as SpacedRepetitionCard[];

    if (exercises.length > 0 || topics.length > 0) {
      setState({ exercises, formulas, topics, srCards });
      setDueCards(getDueCards(srCards));
    }
  }, []);

  const persistSR = (cards: SpacedRepetitionCard[]) => {
    localStorage.setItem("srCards", JSON.stringify(cards));
  };

  const handleCorrect = async (
    imageBase64: string
  ): Promise<CorrectionFeedback> => {
    const res = await fetch("/api/correct", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseQuestion: activeExercise!.question,
        expectedSolution: activeExercise!.solution,
        imageBase64,
      }),
    });
    if (!res.ok) throw new Error("Korrektur fehlgeschlagen");
    return res.json();
  };

  const handleHelpRequest = async (
    imageBase64: string,
    message: string
  ): Promise<string> => {
    const res = await fetch("/api/help", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseQuestion: activeExercise!.question,
        expectedSolution: activeExercise!.solution,
        imageBase64,
        userMessage: message,
      }),
    });
    if (!res.ok) throw new Error("Hilfe-Anfrage fehlgeschlagen");
    const json = await res.json();
    return json.content;
  };

  const handleComplete = (correct: boolean) => {
    if (!activeExercise || !state) return;
    const rating: Rating = correct ? "good" : "again";
    const existingCard = state.srCards.find(
      (c) => c.exerciseId === activeExercise.id
    );

    let updatedCards: SpacedRepetitionCard[];
    if (existingCard) {
      updatedCards = state.srCards.map((c) =>
        c.exerciseId === activeExercise.id ? scheduleReview(c, rating) : c
      );
    } else {
      const newCard = createCard(
        activeExercise.id,
        activeExercise.topic,
        activeExercise.difficulty
      );
      const reviewed = scheduleReview(newCard, rating);
      updatedCards = [...state.srCards, reviewed];
    }

    setState({ ...state, srCards: updatedCards });
    persistSR(updatedCards);
    setDueCards(getDueCards(updatedCards));
    setActiveExercise(null);
  };

  if (activeExercise && state) {
    const topicFormulas = state.formulas.filter(
      (f) => f.topic === activeExercise.topic
    );

    return (
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <button
          onClick={() => setActiveExercise(null)}
          className="text-sm text-slate-400 hover:text-white mb-6"
        >
          ← Zurück zur Übersicht
        </button>
        <QuizMode
          key={activeExercise.id}
          exercise={activeExercise}
          formulas={topicFormulas}
          onComplete={handleComplete}
          onHelpRequest={handleHelpRequest}
          onCorrect={handleCorrect}
        />
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Lernmodus</h1>

      {!state ||
      (state.topics.length === 0 && state.exercises.length === 0) ? (
        <div className="bg-slate-800 rounded-xl p-12 text-center space-y-4">
          <p className="text-slate-400 text-lg">
            Noch keine Skripte analysiert.
          </p>
          <a
            href="/upload"
            className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium"
          >
            Skripte hochladen
          </a>
        </div>
      ) : (
        <>
          {dueCards.length > 0 && (
            <div className="bg-amber-900/20 border border-amber-700/50 rounded-xl p-6">
              <h2 className="text-lg font-bold mb-2">
                🔄 {dueCards.length} Wiederholungen fällig
              </h2>
              <p className="text-amber-400 text-sm mb-3">
                Diese Aufgaben solltest du heute wiederholen.
              </p>
              {dueCards.map((card) => {
                const ex = state.exercises.find(
                  (e) => e.id === card.exerciseId
                );
                return ex ? (
                  <button
                    key={card.exerciseId}
                    onClick={() => setActiveExercise(ex)}
                    className="block w-full text-left px-4 py-3 bg-slate-800 rounded-lg mb-2 hover:bg-slate-700"
                  >
                    <span className="font-medium">
                      {ex.question.slice(0, 80)}...
                    </span>
                    <span className="text-slate-500 text-xs ml-2">
                      {card.repetitions}× wiederholt · {card.topic}
                    </span>
                  </button>
                ) : null;
              })}
            </div>
          )}

          <div className="space-y-4">
            <h2 className="text-xl font-bold">Themen</h2>
            {state.topics.map((topic) => {
              const mastery = topicMastery(state.srCards, topic.name);
              return (
                <div
                  key={topic.name}
                  className="bg-slate-800 rounded-xl overflow-hidden"
                >
                  <button
                    onClick={() =>
                      setSelectedTopic(
                        selectedTopic === topic.name ? null : topic.name
                      )
                    }
                    className="w-full text-left p-5 hover:bg-slate-700 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-lg">{topic.name}</h3>
                        <p className="text-slate-400 text-sm">
                          {topic.exercises.length} Aufgaben
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full transition-all"
                            style={{ width: `${mastery * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-500">
                          {Math.round(mastery * 100)}%
                        </span>
                      </div>
                    </div>
                  </button>

                  {selectedTopic === topic.name && (
                    <div className="px-5 pb-5 space-y-2 border-t border-slate-700 pt-4">
                      {topic.exercises.map((ex) => (
                        <button
                          key={ex.id}
                          onClick={() => setActiveExercise(ex)}
                          className="block w-full text-left px-4 py-3 bg-slate-900 rounded-lg hover:bg-slate-700 transition-colors"
                        >
                          <p className="text-sm font-medium">
                            {ex.question.slice(0, 100)}
                            {ex.question.length > 100 ? "..." : ""}
                          </p>
                          <span className="text-xs text-slate-500">
                            Schwierigkeit: {ex.difficulty}
                          </span>
                        </button>
                      ))}
                      <button
                        onClick={async () => {
                          const res = await fetch("/api/generate", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              topic: topic.name,
                              difficulty: "medium",
                              count: 3,
                            }),
                          });
                          const json = await res.json();
                          const currentExercises = JSON.parse(
                            localStorage.getItem("exercises") || "[]"
                          );
                          const updated = [
                            ...currentExercises,
                            ...json.exercises,
                          ];
                          localStorage.setItem(
                            "exercises",
                            JSON.stringify(updated)
                          );

                          const currentTopics = JSON.parse(
                            localStorage.getItem("topics") || "[]"
                          );
                          const tIdx = currentTopics.findIndex(
                            (t: AnalyzedTopic) => t.name === topic.name
                          );
                          if (tIdx >= 0) {
                            currentTopics[tIdx].exercises.push(
                              ...json.exercises
                            );
                            localStorage.setItem(
                              "topics",
                              JSON.stringify(currentTopics)
                            );
                          }
                          setState({
                            ...state,
                            exercises: updated,
                            topics: currentTopics,
                          });
                        }}
                        className="w-full py-2 text-sm text-blue-400 hover:text-blue-300"
                      >
                        + Weitere Aufgaben generieren
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
