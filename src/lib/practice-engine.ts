import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

export type PracticeMode =
  | "RANDOM"
  | "UNSEEN"
  | "INCORRECT"
  | "FLAGGED"
  | "WEAK_AREAS"
  | "TOPIC"
  | "TIMED_EXAM"
  | "CUSTOM";

export type RandomStrategy = "PURE_RANDOM" | "SMART_RANDOM" | "EXAM_BALANCED";

export type PracticeFilters = {
  specialtyId?: string;
  topicId?: string;
  difficulty?: "EASY" | "MEDIUM" | "HARD";
  count: number;
  strategy?: RandomStrategy;
};

type Candidate = {
  id: string;
  specialtyId: string;
  topicId: string | null;
  weight: number;
};

/** Weighted sample without replacement (higher weight = more likely to be picked). */
function weightedSample(candidates: Candidate[], n: number): Candidate[] {
  const pool = [...candidates];
  const result: Candidate[] = [];
  while (pool.length > 0 && result.length < n) {
    const totalWeight = pool.reduce((sum, c) => sum + c.weight, 0);
    let r = Math.random() * totalWeight;
    let idx = 0;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i].weight;
      if (r <= 0) {
        idx = i;
        break;
      }
    }
    result.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return result;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Distributes a balanced spread of questions across the specialties present in the pool. */
function examBalancedSample(candidates: Candidate[], n: number): Candidate[] {
  const bySpecialty = new Map<string, Candidate[]>();
  for (const c of candidates) {
    const list = bySpecialty.get(c.specialtyId) ?? [];
    list.push(c);
    bySpecialty.set(c.specialtyId, list);
  }
  const groups = [...bySpecialty.values()].map((g) => shuffle(g));
  const result: Candidate[] = [];
  let round = 0;
  while (result.length < n && groups.some((g) => g.length > round)) {
    for (const g of groups) {
      if (result.length >= n) break;
      if (g[round]) result.push(g[round]);
    }
    round++;
  }
  return result;
}

export async function buildPracticeSession(
  userId: string,
  mode: PracticeMode,
  filters: PracticeFilters
) {
  const where: Prisma.QuestionWhereInput = { status: "PUBLISHED" };
  if (filters.specialtyId) where.specialtyId = filters.specialtyId;
  if (filters.topicId) where.topicId = filters.topicId;
  if (filters.difficulty) where.difficulty = filters.difficulty;

  if (mode === "WEAK_AREAS") {
    const { getWeakAreas } = await import("@/lib/stats");
    const weak = await getWeakAreas(userId, 5);
    if (weak.length > 0) {
      where.specialtyId = { in: weak.map((w) => w.id) };
    }
  }

  if (mode === "FLAGGED") {
    const flagged = await prisma.bookmark.findMany({
      where: { userId, type: "QUESTION" },
      select: { questionId: true },
    });
    where.id = { in: flagged.map((f) => f.questionId!).filter(Boolean) };
  }

  const questions = await prisma.question.findMany({
    where,
    select: {
      id: true,
      specialtyId: true,
      topicId: true,
      attempts: {
        where: { userId },
        select: { isCorrect: true },
        orderBy: { attemptedAt: "asc" },
      },
      bookmarks: {
        where: { userId, type: "QUESTION" },
        select: { id: true },
      },
    },
  });

  const flaggedIds = new Set(
    questions.filter((q) => q.bookmarks.length > 0).map((q) => q.id)
  );

  let pool = questions;
  if (mode === "UNSEEN") {
    pool = pool.filter((q) => q.attempts.length === 0);
  } else if (mode === "INCORRECT") {
    pool = pool.filter((q) => {
      const last = q.attempts[q.attempts.length - 1];
      return last && !last.isCorrect;
    });
  }

  const candidates: Candidate[] = pool.map((q) => {
    let weight = 2; // seen, not mastered
    const last = q.attempts[q.attempts.length - 1];
    const lastThree = q.attempts.slice(-3);
    const mastered = lastThree.length === 3 && lastThree.every((a) => a.isCorrect);

    if (q.attempts.length === 0) weight = 5;
    else if (last && !last.isCorrect) weight = 4;
    else if (mastered) weight = 1;

    if (flaggedIds.has(q.id)) weight += 2;

    return { id: q.id, specialtyId: q.specialtyId, topicId: q.topicId, weight };
  });

  const strategy: RandomStrategy =
    filters.strategy ?? (mode === "TIMED_EXAM" ? "EXAM_BALANCED" : "SMART_RANDOM");

  let selected: Candidate[];
  if (strategy === "PURE_RANDOM") {
    selected = shuffle(candidates).slice(0, filters.count);
  } else if (strategy === "EXAM_BALANCED") {
    selected = examBalancedSample(candidates, filters.count);
  } else {
    selected = weightedSample(candidates, filters.count);
  }

  return selected.map((c) => c.id);
}
