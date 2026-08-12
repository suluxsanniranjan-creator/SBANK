import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Badge, difficultyTone } from "@/components/ui/badge";
import { GraduationCap, Trash2, BookOpen, ShieldCheck } from "lucide-react";
import { deleteQuestionAction, startSingleQuestionSession } from "../actions";
import { FlagButton } from "./flag-button";

export default async function QuestionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const userId = session!.user.id;

  const question = await prisma.question.findUnique({
    where: { id },
    include: {
      specialty: true,
      system: true,
      topic: true,
      source: true,
      options: { orderBy: { sortOrder: "asc" } },
      tags: { include: { tag: true } },
      mlaMappings: { include: { mlaContent: true } },
      guidelineLinks: { include: { guideline: true } },
      noteLinks: { where: { note: { userId } }, include: { note: true } },
      bookmarks: { where: { userId, type: "QUESTION" } },
      attempts: { where: { userId }, orderBy: { attemptedAt: "asc" } },
    },
  });

  if (!question) notFound();

  const canManage = question.createdById === userId || session!.user.role === "ADMIN";
  const correctOption = question.options.find((o) => o.isCorrect);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone="primary">{question.specialty.name}</Badge>
        {question.topic && <Badge tone="neutral">{question.topic.name}</Badge>}
        <Badge tone={difficultyTone(question.difficulty)}>{question.difficulty}</Badge>
        <Badge tone="neutral">{question.status}</Badge>
        {question.isDemo && <Badge tone="accent">Demo Question</Badge>}
        <div className="ml-auto flex items-center gap-2">
          <FlagButton questionId={question.id} initialFlagged={question.bookmarks.length > 0} />
          {canManage && (
            <>
              <Link
                href={`/question-bank/${question.id}/edit`}
                className="focus-ring rounded-lg border border-border-strong px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"
              >
                Edit
              </Link>
              <form action={deleteQuestionAction.bind(null, question.id)}>
                <button
                  type="submit"
                  className="focus-ring flex items-center gap-1 rounded-lg border border-danger/30 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger-tint"
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        {question.vignette && <p className="mb-3 leading-relaxed">{question.vignette}</p>}
        <p className="mb-4 leading-relaxed">{question.stem}</p>
        <p className="mb-5 font-medium">{question.leadIn}</p>

        <div className="space-y-2">
          {question.options.map((o) => (
            <div
              key={o.id}
              className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${
                o.isCorrect
                  ? "border-success bg-success-tint text-success"
                  : "border-border"
              }`}
            >
              <span className="flex size-6 flex-none items-center justify-center rounded-full border border-current text-xs font-semibold">
                {o.label}
              </span>
              <span className="flex-1 leading-relaxed">{o.text}</span>
            </div>
          ))}
        </div>

        <form action={startSingleQuestionSession.bind(null, question.id)} className="mt-5">
          <button
            type="submit"
            className="focus-ring flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            <GraduationCap size={15} />
            Practise this question
          </button>
        </form>
      </div>

      <div className="mt-4 space-y-5 rounded-xl border border-border bg-surface p-6">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Correct answer
          </p>
          <p className="text-sm font-semibold">
            {correctOption?.label}. {correctOption?.text}
          </p>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Explanation
          </p>
          <p className="text-sm leading-relaxed">{question.explanation}</p>
        </div>
        {question.learningPoints.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Key learning points
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
              {question.learningPoints.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        )}
        {question.references.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              References
            </p>
            <ul className="space-y-1 text-sm text-muted-foreground">
              {question.references.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {question.guidelineLinks.length > 0 && (
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <ShieldCheck size={13} /> NICE guidance
            </p>
            <ul className="space-y-1 text-sm">
              {question.guidelineLinks.map((g) => (
                <li key={g.guideline.id}>
                  <Link href={`/guidelines/${g.guideline.id}`} className="text-primary hover:underline">
                    {g.guideline.referenceCode} — {g.guideline.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {question.noteLinks.length > 0 && (
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <BookOpen size={13} /> Related notes
            </p>
            <ul className="space-y-1">
              {question.noteLinks.map((n) => (
                <li key={n.note.id}>
                  <Link href={`/notes/${n.note.id}`} className="text-sm text-primary hover:underline">
                    {n.note.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {(question.mlaMappings.length > 0 || question.tags.length > 0) && (
          <div className="flex flex-wrap gap-1.5">
            {question.mlaMappings.map((m) => (
              <Badge key={m.mlaContent.id} tone="accent">
                MLA: {m.mlaContent.title}
              </Badge>
            ))}
            {question.tags.map((t) => (
              <Badge key={t.tag.id} tone="neutral">
                #{t.tag.name}
              </Badge>
            ))}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Source: {question.source?.name ?? "SBank"}
          {question.attempts.length > 0 &&
            ` · Attempted ${question.attempts.length} time${question.attempts.length === 1 ? "" : "s"}`}
        </p>
      </div>
    </div>
  );
}
