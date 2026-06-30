import type { SpacedRepetitionCard } from "@/types";

/**
 * SM-2 Algorithmus (SuperMemo 2).
 * Parameter wie Anki: ease startet bei 2.5, min 1.3.
 */

const DEFAULT_EASE = 2.5;
const MIN_EASE = 1.3;
const EASE_DELTA_EASY = 0.15;
const EASE_DELTA_HARD = -0.15;
const EASE_DELTA_AGAIN = -0.2;
const INTERVAL_EASY_MULT = 1.3;
const HARD_INTERVAL_MULT = 1.2;
const AGAIN_INTERVAL = 1;

export type Rating = "again" | "hard" | "good" | "easy";

export function scheduleReview(
  card: SpacedRepetitionCard,
  rating: Rating
): SpacedRepetitionCard {
  let { ease, interval, repetitions } = card;

  switch (rating) {
    case "again":
      repetitions = 0;
      interval = AGAIN_INTERVAL;
      ease = Math.max(MIN_EASE, ease + EASE_DELTA_AGAIN);
      break;
    case "hard":
      repetitions += 1;
      interval = Math.max(1, Math.round(interval * HARD_INTERVAL_MULT));
      ease = Math.max(MIN_EASE, ease + EASE_DELTA_HARD);
      break;
    case "good":
      repetitions += 1;
      interval = Math.round(interval * ease);
      break;
    case "easy":
      repetitions += 1;
      interval = Math.round(interval * ease * INTERVAL_EASY_MULT);
      ease = ease + EASE_DELTA_EASY;
      break;
  }

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + interval);

  return {
    ...card,
    ease,
    interval,
    repetitions,
    nextReview: nextDate.toISOString().split("T")[0],
  };
}

export function createCard(
  exerciseId: string,
  topic: string,
  difficulty: "easy" | "medium" | "hard"
): SpacedRepetitionCard {
  const today = new Date().toISOString().split("T")[0];
  return {
    exerciseId,
    topic,
    difficulty,
    nextReview: today,
    interval: 0,
    ease: DEFAULT_EASE,
    repetitions: 0,
  };
}

export function getDueCards(
  cards: SpacedRepetitionCard[]
): SpacedRepetitionCard[] {
  const today = new Date().toISOString().split("T")[0];
  return cards.filter((c) => c.nextReview <= today);
}

export function getNewCards(
  cards: SpacedRepetitionCard[]
): SpacedRepetitionCard[] {
  return cards.filter((c) => c.repetitions === 0);
}

export function topicMastery(
  cards: SpacedRepetitionCard[],
  topic: string
): number {
  const topicCards = cards.filter((c) => c.topic === topic);
  if (topicCards.length === 0) return 0;
  const avgEase =
    topicCards.reduce((s, c) => s + c.ease, 0) / topicCards.length;
  const avgReps =
    topicCards.reduce((s, c) => s + c.repetitions, 0) / topicCards.length;
  const easeScore = Math.min(1, avgEase / 3.0);
  const repScore = Math.min(1, avgReps / 5);
  return easeScore * 0.5 + repScore * 0.5;
}
