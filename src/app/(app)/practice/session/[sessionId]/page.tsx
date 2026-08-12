import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PracticeRunner } from "./practice-runner";

export default async function PracticeSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const revisionSession = await prisma.revisionSession.findUnique({
    where: { id: sessionId },
  });
  if (!revisionSession || revisionSession.userId !== session.user.id) {
    notFound();
  }

  const questions = await prisma.question.findMany({
    where: { id: { in: revisionSession.questionIds } },
    include: {
      options: { orderBy: { sortOrder: "asc" } },
      specialty: true,
      topic: true,
      system: true,
      tags: { include: { tag: true } },
      mlaMappings: { include: { mlaContent: true } },
      guidelineLinks: { include: { guideline: true } },
      noteLinks: {
        where: { note: { userId: session.user.id } },
        include: { note: true },
      },
      bookmarks: { where: { userId: session.user.id, type: "QUESTION" } },
    },
  });

  const orderedQuestions = revisionSession.questionIds
    .map((id) => questions.find((q) => q.id === id))
    .filter((q): q is (typeof questions)[number] => Boolean(q));

  const existingAttempts = await prisma.questionAttempt.findMany({
    where: { sessionId },
    orderBy: { attemptedAt: "asc" },
  });

  return (
    <PracticeRunner
      sessionId={sessionId}
      mode={revisionSession.mode}
      durationLimitSeconds={revisionSession.durationLimitSeconds}
      alreadyCompleted={Boolean(revisionSession.completedAt)}
      questions={orderedQuestions.map((q) => ({
        id: q.id,
        stem: q.stem,
        vignette: q.vignette,
        leadIn: q.leadIn,
        explanation: q.explanation,
        learningPoints: q.learningPoints,
        references: q.references,
        difficulty: q.difficulty,
        isDemo: q.isDemo,
        isAiGenerated: q.isAiGenerated,
        niceReference: q.niceReference,
        specialty: q.specialty,
        topic: q.topic,
        system: q.system,
        tags: q.tags.map((t) => t.tag),
        mlaContents: q.mlaMappings.map((m) => m.mlaContent),
        guidelines: q.guidelineLinks.map((g) => g.guideline),
        notes: q.noteLinks.map((n) => n.note),
        flagged: q.bookmarks.length > 0,
        options: q.options.map((o) => ({
          id: o.id,
          label: o.label,
          text: o.text,
          isCorrect: o.isCorrect,
          explanation: o.explanation,
        })),
      }))}
      existingAttempts={existingAttempts.map((a) => ({
        questionId: a.questionId,
        selectedOptionId: a.selectedOptionId,
        isCorrect: a.isCorrect,
      }))}
    />
  );
}
