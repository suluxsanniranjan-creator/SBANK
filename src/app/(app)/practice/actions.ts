"use server";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  buildPracticeSession,
  type PracticeMode,
  type RandomStrategy,
} from "@/lib/practice-engine";

async function requireUserId() {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated");
  return session.user.id;
}

export async function startPracticeSession(params: {
  mode: PracticeMode;
  count: number;
  specialtyId?: string;
  topicId?: string;
  difficulty?: "EASY" | "MEDIUM" | "HARD";
  strategy?: RandomStrategy;
  timeLimitMinutes?: number;
}) {
  const userId = await requireUserId();

  const questionIds = await buildPracticeSession(userId, params.mode, {
    specialtyId: params.specialtyId,
    topicId: params.topicId,
    difficulty: params.difficulty,
    count: params.count,
    strategy: params.strategy,
  });

  if (questionIds.length === 0) {
    return { error: "No questions match this selection yet." };
  }

  const revisionSession = await prisma.revisionSession.create({
    data: {
      userId,
      mode: params.mode,
      totalQuestions: questionIds.length,
      questionIds,
      durationLimitSeconds: params.timeLimitMinutes
        ? params.timeLimitMinutes * 60
        : null,
    },
  });

  redirect(`/practice/session/${revisionSession.id}`);
}

export async function submitAttempt(params: {
  sessionId: string;
  questionId: string;
  selectedOptionId: string | null;
  isCorrect: boolean;
  timeSpentSeconds: number;
}) {
  const userId = await requireUserId();

  const session = await prisma.revisionSession.findUnique({
    where: { id: params.sessionId },
  });
  if (!session || session.userId !== userId) {
    throw new Error("Session not found");
  }

  await prisma.questionAttempt.create({
    data: {
      userId,
      questionId: params.questionId,
      sessionId: params.sessionId,
      selectedOptionId: params.selectedOptionId,
      isCorrect: params.isCorrect,
      timeSpentSeconds: params.timeSpentSeconds,
    },
  });

  if (params.isCorrect) {
    await prisma.revisionSession.update({
      where: { id: params.sessionId },
      data: { correctCount: { increment: 1 } },
    });
  }
}

export async function startCustomSession(formData: FormData) {
  const mode = (formData.get("mode") as PracticeMode) || "CUSTOM";
  const count = Number(formData.get("count") ?? 20);
  const specialtyId = (formData.get("specialtyId") as string) || undefined;
  const topicId = (formData.get("topicId") as string) || undefined;
  const difficulty =
    (formData.get("difficulty") as "EASY" | "MEDIUM" | "HARD" | "") || undefined;
  const strategy = (formData.get("strategy") as RandomStrategy) || undefined;
  const timeLimitMinutes = formData.get("timeLimitMinutes")
    ? Number(formData.get("timeLimitMinutes"))
    : undefined;

  await startPracticeSession({
    mode,
    count,
    specialtyId: specialtyId || undefined,
    topicId: topicId || undefined,
    difficulty: difficulty || undefined,
    strategy,
    timeLimitMinutes,
  });
}

export async function toggleFlag(questionId: string) {
  const userId = await requireUserId();
  const existing = await prisma.bookmark.findUnique({
    where: { userId_questionId: { userId, questionId } },
  });

  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    return { flagged: false };
  }
  await prisma.bookmark.create({
    data: { userId, questionId, type: "QUESTION" },
  });
  return { flagged: true };
}

export async function completeSession(sessionId: string) {
  const userId = await requireUserId();
  const session = await prisma.revisionSession.findUnique({
    where: { id: sessionId },
  });
  if (!session || session.userId !== userId) return;

  await prisma.revisionSession.update({
    where: { id: sessionId },
    data: { completedAt: new Date() },
  });
}
