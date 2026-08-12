import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Badge, difficultyTone } from "@/components/ui/badge";
import { Flag, BookOpen, GraduationCap } from "lucide-react";
import { startPracticeSession } from "../practice/actions";

export default async function BookmarksPage() {
  const session = await auth();
  const userId = session!.user.id;

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId },
    include: {
      question: { include: { specialty: true, topic: true } },
      note: { include: { specialty: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const questionBookmarks = bookmarks.filter((b) => b.type === "QUESTION" && b.question);
  const noteBookmarks = bookmarks.filter((b) => b.type === "NOTE" && b.note);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold tracking-tight">Bookmarks &amp; Flagged</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Questions you&apos;ve flagged for review, and notes you&apos;ve bookmarked.
      </p>

      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Flag size={15} className="text-warning" /> Flagged questions ({questionBookmarks.length})
          </h2>
          {questionBookmarks.length > 0 && (
            <form
              action={async (formData: FormData) => {
                "use server";
                void formData;
                await startPracticeSession({ mode: "FLAGGED", count: questionBookmarks.length });
              }}
            >
              <button
                type="submit"
                className="focus-ring flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary-hover"
              >
                <GraduationCap size={13} />
                Practise all flagged
              </button>
            </form>
          )}
        </div>
        <div className="space-y-2">
          {questionBookmarks.map((b) => (
            <Link
              key={b.id}
              href={`/question-bank/${b.question!.id}`}
              className="focus-ring flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm hover:border-primary/40"
            >
              <div>
                <p>{b.question!.leadIn}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {b.question!.specialty.name}
                  {b.question!.topic ? ` · ${b.question!.topic.name}` : ""}
                </p>
              </div>
              <Badge tone={difficultyTone(b.question!.difficulty)}>{b.question!.difficulty}</Badge>
            </Link>
          ))}
          {questionBookmarks.length === 0 && (
            <p className="text-sm text-muted-foreground">No flagged questions yet.</p>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <BookOpen size={15} className="text-primary" /> Bookmarked notes ({noteBookmarks.length})
        </h2>
        <div className="space-y-2">
          {noteBookmarks.map((b) => (
            <Link
              key={b.id}
              href={`/notes/${b.note!.id}`}
              className="focus-ring block rounded-lg border border-border bg-surface px-4 py-3 text-sm hover:border-primary/40"
            >
              {b.note!.title}
            </Link>
          ))}
          {noteBookmarks.length === 0 && (
            <p className="text-sm text-muted-foreground">No bookmarked notes yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
