"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function requireUser() {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated");
  return session.user;
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function findOrCreateTag(name: string) {
  const slug = slugify(name);
  return prisma.tag.upsert({
    where: { slug },
    update: {},
    create: { name: name.trim(), slug },
  });
}

export async function createQuestionAction(formData: FormData) {
  const user = await requireUser();

  const stem = String(formData.get("stem") ?? "").trim();
  const vignette = String(formData.get("vignette") ?? "").trim() || null;
  const leadIn = String(formData.get("leadIn") ?? "").trim();
  const explanation = String(formData.get("explanation") ?? "").trim();
  const specialtyId = String(formData.get("specialtyId") ?? "");
  const systemId = (String(formData.get("systemId") ?? "") || undefined) as
    | string
    | undefined;
  const topicId = (String(formData.get("topicId") ?? "") || undefined) as
    | string
    | undefined;
  const difficulty = String(formData.get("difficulty") ?? "MEDIUM") as
    | "EASY"
    | "MEDIUM"
    | "HARD";
  const status = String(formData.get("status") ?? "PUBLISHED") as
    | "DRAFT"
    | "PUBLISHED"
    | "ARCHIVED";
  const niceReference = String(formData.get("niceReference") ?? "").trim() || null;
  const correctLabel = String(formData.get("correctAnswer") ?? "A");
  const learningPoints = String(formData.get("learningPoints") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const references = String(formData.get("references") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const tagNames = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  if (!stem || !leadIn || !explanation || !specialtyId) {
    throw new Error("Missing required fields");
  }

  const labels = ["A", "B", "C", "D", "E"];
  const options = labels.map((label) => ({
    label,
    text: String(formData.get(`option${label}`) ?? "").trim(),
    explanation: String(formData.get(`optionExplanation${label}`) ?? "").trim() || null,
    isCorrect: label === correctLabel,
    sortOrder: labels.indexOf(label),
  }));

  if (options.some((o) => !o.text)) {
    throw new Error("All five answer options are required");
  }

  const tags = await Promise.all(tagNames.map(findOrCreateTag));

  const question = await prisma.question.create({
    data: {
      stem,
      vignette,
      leadIn,
      explanation,
      learningPoints,
      references,
      difficulty,
      status,
      niceReference,
      specialtyId,
      systemId,
      topicId,
      createdById: user.id,
      sourceId: await personalSourceId(user.id),
      options: { create: options },
      tags: { create: tags.map((t) => ({ tagId: t.id })) },
    },
  });

  revalidatePath("/question-bank");
  redirect(`/question-bank/${question.id}`);
}

async function personalSourceId(userId: string) {
  const source = await prisma.source.upsert({
    where: { id: `personal-${userId}` },
    update: {},
    create: {
      id: `personal-${userId}`,
      name: "Personal",
      type: "PERSONAL",
      verificationStatus: "UNVERIFIED",
    },
  });
  return source.id;
}

export async function updateQuestionAction(questionId: string, formData: FormData) {
  const user = await requireUser();
  const existing = await prisma.question.findUnique({ where: { id: questionId } });
  if (!existing) throw new Error("Question not found");
  if (existing.createdById !== user.id && user.role !== "ADMIN") {
    throw new Error("Not authorised to edit this question");
  }

  const stem = String(formData.get("stem") ?? "").trim();
  const vignette = String(formData.get("vignette") ?? "").trim() || null;
  const leadIn = String(formData.get("leadIn") ?? "").trim();
  const explanation = String(formData.get("explanation") ?? "").trim();
  const specialtyId = String(formData.get("specialtyId") ?? "");
  const systemId = (String(formData.get("systemId") ?? "") || undefined) as
    | string
    | undefined;
  const topicId = (String(formData.get("topicId") ?? "") || undefined) as
    | string
    | undefined;
  const difficulty = String(formData.get("difficulty") ?? "MEDIUM") as
    | "EASY"
    | "MEDIUM"
    | "HARD";
  const status = String(formData.get("status") ?? "PUBLISHED") as
    | "DRAFT"
    | "PUBLISHED"
    | "ARCHIVED";
  const niceReference = String(formData.get("niceReference") ?? "").trim() || null;
  const correctLabel = String(formData.get("correctAnswer") ?? "A");
  const learningPoints = String(formData.get("learningPoints") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const references = String(formData.get("references") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const tagNames = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const labels = ["A", "B", "C", "D", "E"];
  const options = labels.map((label) => ({
    label,
    text: String(formData.get(`option${label}`) ?? "").trim(),
    explanation: String(formData.get(`optionExplanation${label}`) ?? "").trim() || null,
    isCorrect: label === correctLabel,
    sortOrder: labels.indexOf(label),
  }));

  const tags = await Promise.all(tagNames.map(findOrCreateTag));

  await prisma.$transaction([
    prisma.answerOption.deleteMany({ where: { questionId } }),
    prisma.questionTag.deleteMany({ where: { questionId } }),
    prisma.question.update({
      where: { id: questionId },
      data: {
        stem,
        vignette,
        leadIn,
        explanation,
        learningPoints,
        references,
        difficulty,
        status,
        niceReference,
        specialtyId,
        systemId,
        topicId,
        options: { create: options },
        tags: { create: tags.map((t) => ({ tagId: t.id })) },
      },
    }),
  ]);

  revalidatePath(`/question-bank/${questionId}`);
  redirect(`/question-bank/${questionId}`);
}

export async function deleteQuestionAction(questionId: string) {
  const user = await requireUser();
  const question = await prisma.question.findUnique({ where: { id: questionId } });
  if (!question) return;
  if (question.createdById !== user.id && user.role !== "ADMIN") {
    throw new Error("Not authorised to delete this question");
  }
  await prisma.question.delete({ where: { id: questionId } });
  revalidatePath("/question-bank");
  redirect("/question-bank");
}

export async function startSingleQuestionSession(questionId: string) {
  const user = await requireUser();
  const revisionSession = await prisma.revisionSession.create({
    data: {
      userId: user.id,
      mode: "CUSTOM",
      totalQuestions: 1,
      questionIds: [questionId],
    },
  });
  redirect(`/practice/session/${revisionSession.id}`);
}
