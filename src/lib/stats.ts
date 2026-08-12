import { prisma } from "@/lib/prisma";
import { formatPercent } from "@/lib/utils";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(d: Date) {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export async function getTodayStats(userId: string) {
  const todayStart = startOfDay(new Date());
  const attemptsToday = await prisma.questionAttempt.findMany({
    where: { userId, attemptedAt: { gte: todayStart } },
    select: { isCorrect: true, timeSpentSeconds: true },
  });

  const totalPublished = await prisma.question.count({
    where: { status: "PUBLISHED" },
  });
  const attemptedDistinct = await prisma.questionAttempt.findMany({
    where: { userId },
    distinct: ["questionId"],
    select: { questionId: true },
  });

  const correct = attemptsToday.filter((a) => a.isCorrect).length;
  const studySeconds = attemptsToday.reduce(
    (sum, a) => sum + a.timeSpentSeconds,
    0
  );

  return {
    completedToday: attemptsToday.length,
    accuracyToday: formatPercent(correct, attemptsToday.length),
    remaining: Math.max(0, totalPublished - attemptedDistinct.length),
    studyMinutesToday: Math.round(studySeconds / 60),
    streak: await getStreak(userId),
  };
}

export async function getStreak(userId: string): Promise<number> {
  const attempts = await prisma.questionAttempt.findMany({
    where: { userId },
    select: { attemptedAt: true },
    orderBy: { attemptedAt: "desc" },
    take: 500,
  });
  if (attempts.length === 0) return 0;

  const days = new Set(
    attempts.map((a) => startOfDay(a.attemptedAt).getTime())
  );

  let streak = 0;
  let cursor = startOfDay(new Date()).getTime();
  // Allow the streak to count from yesterday if nothing done yet today.
  if (!days.has(cursor)) {
    const yesterday = cursor - DAY_MS;
    if (!days.has(yesterday)) return 0;
    cursor = yesterday;
  }
  while (days.has(cursor)) {
    streak += 1;
    cursor -= DAY_MS;
  }
  return streak;
}

export async function getOverviewStats(userId: string) {
  const [totalPublished, attempts, flaggedCount] = await Promise.all([
    prisma.question.count({ where: { status: "PUBLISHED" } }),
    prisma.questionAttempt.findMany({
      where: { userId },
      select: { questionId: true, isCorrect: true },
    }),
    prisma.bookmark.count({ where: { userId, type: "QUESTION" } }),
  ]);

  const distinctAttempted = new Set(attempts.map((a) => a.questionId));
  const correctCount = attempts.filter((a) => a.isCorrect).length;

  return {
    totalQuestions: totalPublished,
    questionsAnswered: distinctAttempted.size,
    questionsRemaining: Math.max(0, totalPublished - distinctAttempted.size),
    accuracy: formatPercent(correctCount, attempts.length),
    totalAttempts: attempts.length,
    flaggedCount,
  };
}

export type SpecialtyPerformance = {
  id: string;
  name: string;
  slug: string;
  questionCount: number;
  attempted: number;
  correct: number;
  accuracy: number;
};

export async function getSpecialtyPerformance(
  userId: string
): Promise<SpecialtyPerformance[]> {
  const specialties = await prisma.specialty.findMany({
    include: {
      questions: {
        where: { status: "PUBLISHED" },
        select: {
          id: true,
          attempts: {
            where: { userId },
            select: { isCorrect: true },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return specialties.map((s) => {
    const allAttempts = s.questions.flatMap((q) => q.attempts);
    const attemptedQuestions = s.questions.filter(
      (q) => q.attempts.length > 0
    ).length;
    const correct = allAttempts.filter((a) => a.isCorrect).length;
    return {
      id: s.id,
      name: s.name,
      slug: s.slug,
      questionCount: s.questions.length,
      attempted: attemptedQuestions,
      correct,
      accuracy: formatPercent(correct, allAttempts.length),
    };
  });
}

export type TopicPerformance = {
  id: string;
  name: string;
  slug: string;
  specialtyName: string;
  questionCount: number;
  attempts: number;
  correct: number;
  accuracy: number;
};

export async function getTopicPerformance(
  userId: string
): Promise<TopicPerformance[]> {
  const topics = await prisma.topic.findMany({
    include: {
      specialty: { select: { name: true } },
      questions: {
        where: { status: "PUBLISHED" },
        select: {
          attempts: { where: { userId }, select: { isCorrect: true } },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return topics.map((t) => {
    const allAttempts = t.questions.flatMap((q) => q.attempts);
    const correct = allAttempts.filter((a) => a.isCorrect).length;
    return {
      id: t.id,
      name: t.name,
      slug: t.slug,
      specialtyName: t.specialty.name,
      questionCount: t.questions.length,
      attempts: allAttempts.length,
      correct,
      accuracy: formatPercent(correct, allAttempts.length),
    };
  });
}

export async function getWeakAreas(userId: string, limit = 5) {
  const specialties = await getSpecialtyPerformance(userId);
  return specialties
    .filter((s) => s.attempted >= 3)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, limit);
}

export async function getDailyActivity(userId: string, days = 14) {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));

  const attempts = await prisma.questionAttempt.findMany({
    where: { userId, attemptedAt: { gte: since } },
    select: { attemptedAt: true, isCorrect: true },
  });

  const buckets = new Map<string, { count: number; correct: number }>();
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    buckets.set(d.toISOString().slice(0, 10), { count: 0, correct: 0 });
  }
  for (const a of attempts) {
    const key = startOfDay(a.attemptedAt).toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.count += 1;
      if (a.isCorrect) bucket.correct += 1;
    }
  }

  return Array.from(buckets.entries()).map(([date, v]) => ({
    date: date.slice(5), // MM-DD
    questions: v.count,
    accuracy: formatPercent(v.correct, v.count),
  }));
}

export async function getAverageTimePerQuestion(userId: string) {
  const result = await prisma.questionAttempt.aggregate({
    where: { userId },
    _avg: { timeSpentSeconds: true },
  });
  return Math.round(result._avg.timeSpentSeconds ?? 0);
}

export async function getRecentSessions(userId: string, limit = 5) {
  return prisma.revisionSession.findMany({
    where: { userId },
    orderBy: { startedAt: "desc" },
    take: limit,
  });
}
