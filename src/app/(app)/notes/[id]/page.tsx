import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { renderMarkdown } from "@/lib/markdown";
import { formatDateTime } from "@/lib/utils";
import { Trash2, Pencil } from "lucide-react";
import { deleteNoteAction } from "../actions";
import { QuestionLinker } from "./question-linker";
import { NoteBookmarkButton } from "./note-bookmark-button";

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const userId = session!.user.id;

  const note = await prisma.note.findUnique({
    where: { id },
    include: {
      specialty: true,
      topic: true,
      system: true,
      tags: { include: { tag: true } },
      questions: { include: { question: { include: { specialty: true } } } },
      bookmarks: { where: { userId, type: "NOTE" } },
    },
  });

  if (!note || note.userId !== userId) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {note.specialty && <Badge tone="primary">{note.specialty.name}</Badge>}
          {note.topic && <Badge tone="neutral">{note.topic.name}</Badge>}
          {note.tags.map((t) => (
            <Badge key={t.tag.id} tone="neutral">
              #{t.tag.name}
            </Badge>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <NoteBookmarkButton noteId={note.id} initialBookmarked={note.bookmarks.length > 0} />
          <Link
            href={`/notes/${note.id}/edit`}
            className="focus-ring flex items-center gap-1 rounded-lg border border-border-strong px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"
          >
            <Pencil size={13} />
            Edit
          </Link>
          <form action={deleteNoteAction.bind(null, note.id)}>
            <button
              type="submit"
              className="focus-ring flex items-center gap-1 rounded-lg border border-danger/30 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger-tint"
            >
              <Trash2 size={13} />
              Delete
            </button>
          </form>
        </div>
      </div>

      <h1 className="text-2xl font-semibold tracking-tight">{note.title}</h1>
      <p className="mt-1 text-xs text-muted-foreground">
        Last updated {formatDateTime(note.updatedAt)}
      </p>

      <div
        className="note-content mt-6 rounded-xl border border-border bg-surface p-6"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(note.content) || "<p class='text-muted-foreground'>This note is empty.</p>" }}
      />

      <div className="mt-6">
        <QuestionLinker
          noteId={note.id}
          linked={note.questions.map((q) => ({
            id: q.question.id,
            leadIn: q.question.leadIn,
            specialtyName: q.question.specialty.name,
          }))}
        />
      </div>
    </div>
  );
}
