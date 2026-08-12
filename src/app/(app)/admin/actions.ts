"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Not authorised");
  }
  return session.user;
}

export async function setQuestionStatus(questionId: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED") {
  await requireAdmin();
  await prisma.question.update({ where: { id: questionId }, data: { status } });
  revalidatePath("/admin/questions");
}

export async function adminDeleteQuestion(questionId: string) {
  await requireAdmin();
  await prisma.question.delete({ where: { id: questionId } });
  revalidatePath("/admin/questions");
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function createSpecialtyAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  await prisma.specialty.create({ data: { name, slug: slugify(name) } });
  revalidatePath("/admin/taxonomy");
}

export async function createSystemAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  await prisma.system.create({ data: { name, slug: slugify(name) } });
  revalidatePath("/admin/taxonomy");
}

export async function createTopicAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const specialtyId = String(formData.get("specialtyId") ?? "");
  const systemId = (String(formData.get("systemId") ?? "") || undefined) as string | undefined;
  if (!name || !specialtyId) return;
  await prisma.topic.create({ data: { name, slug: slugify(name), specialtyId, systemId } });
  revalidatePath("/admin/taxonomy");
}

export async function createSourceAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "OTHER") as
    | "PERSONAL"
    | "IMPORTED"
    | "SBANK"
    | "AI_GENERATED"
    | "NICE"
    | "GMC"
    | "OTHER";
  const url = String(formData.get("url") ?? "").trim() || undefined;
  if (!name) return;
  await prisma.source.create({ data: { name, type, url } });
  revalidatePath("/admin/taxonomy");
}

export async function deleteTaxonomyItem(
  kind: "specialty" | "system" | "topic" | "source",
  id: string
) {
  await requireAdmin();
  if (kind === "specialty") await prisma.specialty.delete({ where: { id } });
  if (kind === "system") await prisma.system.delete({ where: { id } });
  if (kind === "topic") await prisma.topic.delete({ where: { id } });
  if (kind === "source") await prisma.source.delete({ where: { id } });
  revalidatePath("/admin/taxonomy");
}

export async function createGuidelineAction(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const referenceCode = String(formData.get("referenceCode") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const keyPoints = String(formData.get("keyPoints") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const specialtyId = (String(formData.get("specialtyId") ?? "") || undefined) as
    | string
    | undefined;
  const status = String(formData.get("status") ?? "UNKNOWN") as
    | "CURRENT"
    | "UPDATED"
    | "WITHDRAWN"
    | "UNKNOWN";

  if (!title || !referenceCode || !url || !summary) return;

  const source = await prisma.source.upsert({
    where: { id: "nice-official" },
    update: {},
    create: {
      id: "nice-official",
      name: "NICE",
      type: "NICE",
      url: "https://www.nice.org.uk",
      verificationStatus: "VERIFIED",
    },
  });

  await prisma.guideline.create({
    data: {
      title,
      referenceCode,
      url,
      summary,
      keyPoints,
      specialtyId,
      status,
      sourceId: source.id,
    },
  });
  revalidatePath("/admin/guidelines");
  revalidatePath("/guidelines");
}

export async function deleteGuidelineAction(id: string) {
  await requireAdmin();
  await prisma.guideline.delete({ where: { id } });
  revalidatePath("/admin/guidelines");
  revalidatePath("/guidelines");
}
