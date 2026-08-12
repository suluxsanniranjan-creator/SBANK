"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getWeakAreas } from "@/lib/stats";

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export type PlanDay = {
  day: string;
  topicName: string;
  topicId: string;
  targetQuestions: number;
};
export type PlanWeek = { weekNumber: number; startDate: string; days: PlanDay[] };

export type GenerateState = { error?: string; planId?: string } | undefined;

export async function generatePlanAction(
  _prevState: GenerateState,
  formData: FormData
): Promise<GenerateState> {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated");
  const userId = session.user.id;

  const examDate = new Date(String(formData.get("examDate")));
  const studyDaysPerWeek = Math.min(7, Math.max(1, Number(formData.get("studyDaysPerWeek") ?? 5)));
  const questionsPerDayTarget = Math.max(5, Number(formData.get("questionsPerDayTarget") ?? 20));
  const priorityTopicIds = formData.getAll("priorityTopicIds").map(String);

  const now = new Date();
  const msPerDay = 24 * 60 * 60 * 1000;
  const daysUntilExam = Math.max(1, Math.ceil((examDate.getTime() - now.getTime()) / msPerDay));
  const weeksAvailable = Math.min(10, Math.max(1, Math.ceil(daysUntilExam / 7)));

  const [topics, weakAreas] = await Promise.all([
    prisma.topic.findMany({
      include: { specialty: true, _count: { select: { questions: true } } },
    }),
    getWeakAreas(userId, 10),
  ]);
  const weakSpecialtyIds = new Set(weakAreas.map((w) => w.id));

  const pool = topics
    .filter((t) => t._count.questions > 0)
    .map((t) => {
      let weight = 1;
      if (priorityTopicIds.includes(t.id)) weight += 3;
      if (weakSpecialtyIds.has(t.specialtyId)) weight += 2;
      return { id: t.id, name: t.name, weight };
    });

  const weightedCycle: { id: string; name: string }[] = [];
  const maxWeight = Math.max(1, ...pool.map((p) => p.weight));
  for (let w = maxWeight; w >= 1; w--) {
    for (const p of pool) {
      if (p.weight >= w) weightedCycle.push({ id: p.id, name: p.name });
    }
  }
  if (weightedCycle.length === 0) {
    return { error: "Add some questions to your bank before generating a plan." };
  }

  const weeks: PlanWeek[] = [];
  let cursor = 0;
  for (let w = 0; w < weeksAvailable; w++) {
    const weekStart = new Date(now.getTime() + w * 7 * msPerDay);
    const days: PlanDay[] = [];
    for (let d = 0; d < studyDaysPerWeek; d++) {
      const topic = weightedCycle[cursor % weightedCycle.length];
      cursor++;
      days.push({
        day: DAY_NAMES[d % 7],
        topicName: topic.name,
        topicId: topic.id,
        targetQuestions: questionsPerDayTarget,
      });
    }
    weeks.push({
      weekNumber: w + 1,
      startDate: weekStart.toISOString().slice(0, 10),
      days,
    });
  }

  const plan = await prisma.revisionPlan.create({
    data: {
      userId,
      examDate,
      studyDaysPerWeek,
      questionsPerDayTarget,
      priorityTopicIds,
      generatedPlan: weeks,
    },
  });

  revalidatePath("/planner");
  return { planId: plan.id };
}

export async function deletePlanAction(planId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated");
  await prisma.revisionPlan.deleteMany({ where: { id: planId, userId: session.user.id } });
  revalidatePath("/planner");
}
