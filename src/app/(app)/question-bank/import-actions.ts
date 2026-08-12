"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { normalizeForDuplicateCheck } from "@/lib/dedupe";

export type ImportRow = {
  question: string;
  vignette?: string;
  leadIn?: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  optionE: string;
  correctAnswer: string; // "A".."E" or full option text
  explanation: string;
  specialty: string;
  system?: string;
  topic?: string;
  difficulty?: string;
  source?: string;
  tags?: string;
};

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function findOrCreateSpecialty(name: string) {
  const slug = slugify(name);
  return prisma.specialty.upsert({
    where: { slug },
    update: {},
    create: { name: name.trim(), slug },
  });
}

async function findOrCreateTopic(name: string, specialtyId: string) {
  const slug = slugify(`${name}`);
  const existing = await prisma.topic.findUnique({ where: { slug } });
  if (existing) return existing;
  return prisma.topic.create({ data: { name: name.trim(), slug, specialtyId } });
}

async function findOrCreateSystem(name: string) {
  const slug = slugify(name);
  return prisma.system.upsert({
    where: { slug },
    update: {},
    create: { name: name.trim(), slug },
  });
}

async function findOrCreateTag(name: string) {
  const slug = slugify(name);
  return prisma.tag.upsert({
    where: { slug },
    update: {},
    create: { name: name.trim(), slug },
  });
}

async function findOrCreateSource(name: string) {
  const existing = await prisma.source.findFirst({ where: { name } });
  if (existing) return existing;
  return prisma.source.create({
    data: { name, type: "IMPORTED", verificationStatus: "UNVERIFIED" },
  });
}

export async function bulkImportQuestions(
  rows: ImportRow[],
  options: { skipDuplicates: boolean }
) {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated");

  const existingQuestions = await prisma.question.findMany({
    select: { stem: true },
  });
  const existingNormalized = existingQuestions.map((q) =>
    normalizeForDuplicateCheck(q.stem)
  );

  const importedSet = new Set<string>();
  let imported = 0;
  let skippedDuplicates = 0;

  for (const row of rows) {
    const normalized = normalizeForDuplicateCheck(row.question);
    const isDuplicate =
      existingNormalized.includes(normalized) || importedSet.has(normalized);

    if (isDuplicate && options.skipDuplicates) {
      skippedDuplicates++;
      continue;
    }

    const specialty = await findOrCreateSpecialty(row.specialty);
    const system = row.system ? await findOrCreateSystem(row.system) : null;
    const topic = row.topic ? await findOrCreateTopic(row.topic, specialty.id) : null;
    const source = await findOrCreateSource(row.source?.trim() || "Imported");
    const tagNames = (row.tags ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const tags = await Promise.all(tagNames.map(findOrCreateTag));

    const optionTexts: Record<string, string> = {
      A: row.optionA,
      B: row.optionB,
      C: row.optionC,
      D: row.optionD,
      E: row.optionE,
    };

    let correctLabel = row.correctAnswer.trim().toUpperCase();
    if (!["A", "B", "C", "D", "E"].includes(correctLabel)) {
      const match = Object.entries(optionTexts).find(
        ([, text]) => text.trim().toLowerCase() === row.correctAnswer.trim().toLowerCase()
      );
      correctLabel = match?.[0] ?? "A";
    }

    const difficulty = ["EASY", "MEDIUM", "HARD"].includes(
      (row.difficulty ?? "").toUpperCase()
    )
      ? (row.difficulty!.toUpperCase() as "EASY" | "MEDIUM" | "HARD")
      : "MEDIUM";

    await prisma.question.create({
      data: {
        stem: row.question,
        vignette: row.vignette || null,
        leadIn: row.leadIn?.trim() || "What is the most appropriate next step?",
        explanation: row.explanation,
        difficulty,
        status: "PUBLISHED",
        specialtyId: specialty.id,
        systemId: system?.id,
        topicId: topic?.id,
        sourceId: source.id,
        createdById: session.user.id,
        options: {
          create: (["A", "B", "C", "D", "E"] as const).map((label, i) => ({
            label,
            text: optionTexts[label],
            isCorrect: label === correctLabel,
            sortOrder: i,
          })),
        },
        tags: { create: tags.map((t) => ({ tagId: t.id })) },
      },
    });

    importedSet.add(normalized);
    imported++;
  }

  revalidatePath("/question-bank");
  return { imported, skippedDuplicates, total: rows.length };
}
