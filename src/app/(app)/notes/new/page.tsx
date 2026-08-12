import { prisma } from "@/lib/prisma";
import { createNoteAction } from "../actions";
import { NoteForm } from "../note-form";

export default async function NewNotePage() {
  const [specialties, systems, topics] = await Promise.all([
    prisma.specialty.findMany({ orderBy: { name: "asc" } }),
    prisma.system.findMany({ orderBy: { name: "asc" } }),
    prisma.topic.findMany({ orderBy: { name: "asc" }, include: { specialty: true } }),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">New note</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Structure your revision into a searchable, linkable note.
      </p>
      <NoteForm
        action={createNoteAction}
        specialties={specialties}
        systems={systems}
        topics={topics}
      />
    </div>
  );
}
