import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NoteForm } from "../../note-form";
import { updateNoteAction } from "../../actions";

export default async function EditNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const [note, specialties, systems, topics] = await Promise.all([
    prisma.note.findUnique({ where: { id }, include: { tags: { include: { tag: true } } } }),
    prisma.specialty.findMany({ orderBy: { name: "asc" } }),
    prisma.system.findMany({ orderBy: { name: "asc" } }),
    prisma.topic.findMany({ orderBy: { name: "asc" }, include: { specialty: true } }),
  ]);

  if (!note) notFound();
  if (note.userId !== session!.user.id) redirect(`/notes/${id}`);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">Edit note</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">Update this note.</p>
      <NoteForm
        action={updateNoteAction.bind(null, id)}
        specialties={specialties}
        systems={systems}
        topics={topics}
        initial={{
          title: note.title,
          content: note.content,
          specialtyId: note.specialtyId,
          systemId: note.systemId,
          topicId: note.topicId,
          tags: note.tags.map((t) => t.tag.name),
        }}
      />
    </div>
  );
}
