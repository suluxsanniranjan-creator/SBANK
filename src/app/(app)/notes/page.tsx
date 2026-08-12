import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Plus, NotebookPen } from "lucide-react";
import type { Prisma } from "@/generated/prisma/client";

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const session = await auth();
  const userId = session!.user.id;

  const where: Prisma.NoteWhereInput = { userId };
  if (params.q) {
    where.OR = [
      { title: { contains: params.q, mode: "insensitive" } },
      { content: { contains: params.q, mode: "insensitive" } },
    ];
  }
  if (params.specialty) where.specialty = { slug: params.specialty };

  const [notes, specialties] = await Promise.all([
    prisma.note.findMany({
      where,
      include: {
        specialty: true,
        topic: true,
        tags: { include: { tag: true } },
        questions: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.specialty.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Notes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your personal medical knowledge base — {notes.length} note{notes.length === 1 ? "" : "s"}.
          </p>
        </div>
        <Link
          href="/notes/new"
          className="focus-ring flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
        >
          <Plus size={15} />
          New note
        </Link>
      </div>

      <form className="mb-6 flex flex-wrap gap-3">
        <input
          type="search"
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Search notes…"
          className="focus-ring flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm"
        />
        <select
          name="specialty"
          defaultValue={params.specialty ?? ""}
          className="focus-ring rounded-lg border border-border bg-surface px-3 py-2 text-sm"
        >
          <option value="">All specialties</option>
          {specialties.map((s) => (
            <option key={s.id} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="focus-ring rounded-lg border border-border-strong px-4 py-2 text-sm font-medium hover:bg-surface-muted"
        >
          Search
        </button>
      </form>

      {notes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center">
          <NotebookPen size={28} className="mx-auto text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            No notes yet. Turn your revision into a searchable knowledge base.
          </p>
          <Link href="/notes/new" className="mt-3 inline-block text-sm text-primary hover:underline">
            Create your first note
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <Link
              key={note.id}
              href={`/notes/${note.id}`}
              className="focus-ring flex flex-col rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
            >
              <h3 className="font-semibold">{note.title}</h3>
              <p className="mt-1 line-clamp-3 flex-1 text-sm text-muted-foreground">
                {note.content.replace(/[#>*_`|=-]/g, "").slice(0, 160) || "Empty note"}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {note.specialty && <Badge tone="primary">{note.specialty.name}</Badge>}
                {note.topic && <Badge tone="neutral">{note.topic.name}</Badge>}
                {note.tags.slice(0, 2).map((t) => (
                  <Badge key={t.tag.id} tone="neutral">
                    #{t.tag.name}
                  </Badge>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>{formatDate(note.updatedAt)}</span>
                {note.questions.length > 0 && (
                  <span>{note.questions.length} linked question{note.questions.length === 1 ? "" : "s"}</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
