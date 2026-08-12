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

function readNoteFields(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "");
  const specialtyId = (String(formData.get("specialtyId") ?? "") || undefined) as
    | string
    | undefined;
  const systemId = (String(formData.get("systemId") ?? "") || undefined) as
    | string
    | undefined;
  const topicId = (String(formData.get("topicId") ?? "") || undefined) as
    | string
    | undefined;
  const tagNames = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  return { title, content, specialtyId, systemId, topicId, tagNames };
}

export async function createNoteAction(formData: FormData) {
  const user = await requireUser();
  const { title, content, specialtyId, systemId, topicId, tagNames } =
    readNoteFields(formData);
  if (!title) throw new Error("Title is required");

  const tags = await Promise.all(tagNames.map(findOrCreateTag));

  const note = await prisma.note.create({
    data: {
      userId: user.id,
      title,
      content,
      specialtyId,
      systemId,
      topicId,
      tags: { create: tags.map((t) => ({ tagId: t.id })) },
    },
  });

  revalidatePath("/notes");
  redirect(`/notes/${note.id}`);
}

export async function updateNoteAction(noteId: string, formData: FormData) {
  const user = await requireUser();
  const existing = await prisma.note.findUnique({ where: { id: noteId } });
  if (!existing || existing.userId !== user.id) throw new Error("Not found");

  const { title, content, specialtyId, systemId, topicId, tagNames } =
    readNoteFields(formData);
  const tags = await Promise.all(tagNames.map(findOrCreateTag));

  await prisma.$transaction([
    prisma.noteTag.deleteMany({ where: { noteId } }),
    prisma.note.update({
      where: { id: noteId },
      data: {
        title,
        content,
        specialtyId,
        systemId,
        topicId,
        tags: { create: tags.map((t) => ({ tagId: t.id })) },
      },
    }),
  ]);

  revalidatePath(`/notes/${noteId}`);
  redirect(`/notes/${noteId}`);
}

export async function deleteNoteAction(noteId: string) {
  const user = await requireUser();
  const existing = await prisma.note.findUnique({ where: { id: noteId } });
  if (!existing || existing.userId !== user.id) return;
  await prisma.note.delete({ where: { id: noteId } });
  revalidatePath("/notes");
  redirect("/notes");
}

export async function linkQuestionToNote(noteId: string, questionId: string) {
  const user = await requireUser();
  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note || note.userId !== user.id) return;
  await prisma.noteQuestionLink.upsert({
    where: { noteId_questionId: { noteId, questionId } },
    update: {},
    create: { noteId, questionId },
  });
  revalidatePath(`/notes/${noteId}`);
}

export async function unlinkQuestionFromNote(noteId: string, questionId: string) {
  const user = await requireUser();
  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note || note.userId !== user.id) return;
  await prisma.noteQuestionLink.delete({
    where: { noteId_questionId: { noteId, questionId } },
  });
  revalidatePath(`/notes/${noteId}`);
}

export async function searchQuestionsForLink(query: string) {
  if (!query.trim()) return [];
  const questions = await prisma.question.findMany({
    where: {
      status: "PUBLISHED",
      OR: [
        { stem: { contains: query, mode: "insensitive" } },
        { leadIn: { contains: query, mode: "insensitive" } },
      ],
    },
    select: { id: true, leadIn: true, specialty: { select: { name: true } } },
    take: 8,
  });
  return questions;
}

export async function toggleNoteBookmark(noteId: string) {
  const user = await requireUser();
  const existing = await prisma.bookmark.findUnique({
    where: { userId_noteId: { userId: user.id, noteId } },
  });
  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    return { bookmarked: false };
  }
  await prisma.bookmark.create({
    data: { userId: user.id, noteId, type: "NOTE" },
  });
  return { bookmarked: true };
}
