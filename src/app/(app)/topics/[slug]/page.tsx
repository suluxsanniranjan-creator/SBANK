import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Badge, difficultyTone } from "@/components/ui/badge";
import { formatPercent } from "@/lib/utils";
import { GraduationCap, ShieldCheck, BookOpen, Map } from "lucide-react";
import { startPracticeSession } from "../../practice/actions";

export default async function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();
  const userId = session!.user.id;

  const topic = await prisma.topic.findUnique({
    where: { slug },
    include: {
      specialty: true,
      system: true,
      questions: {
        where: { status: "PUBLISHED" },
        include: {
          attempts: { where: { userId }, select: { isCorrect: true } },
        },
      },
      notes: { where: { userId } },
      guidelines: true,
    },
  });
  if (!topic) notFound();

  const mlaContents = await prisma.mLAContent.findMany({
    where: { questionMappings: { some: { question: { topicId: topic.id } } } },
  });

  const allAttempts = topic.questions.flatMap((q) => q.attempts);
  const correct = allAttempts.filter((a) => a.isCorrect).length;
  const accuracy = formatPercent(correct, allAttempts.length);

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-medium uppercase tracking-wide text-primary">
        {topic.specialty.name}
        {topic.system ? ` · ${topic.system.name}` : ""}
      </p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">{topic.name}</h1>
      {topic.description && (
        <p className="mt-2 text-sm text-muted-foreground">{topic.description}</p>
      )}

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Stat label="Questions" value={topic.questions.length} />
        <Stat label="Your accuracy" value={allAttempts.length > 0 ? `${accuracy}%` : "—"} />
        <Stat label="Notes" value={topic.notes.length} />
      </div>

      <form
        action={async (formData: FormData) => {
          "use server";
          void formData;
          await startPracticeSession({ mode: "TOPIC", count: 20, topicId: topic.id });
        }}
        className="mt-4"
      >
        <button
          type="submit"
          className="focus-ring flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
        >
          <GraduationCap size={15} />
          Practise this topic
        </button>
      </form>

      <section className="mt-8">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <GraduationCap size={15} className="text-primary" /> Questions ({topic.questions.length})
        </h2>
        <div className="space-y-2">
          {topic.questions.map((q) => (
            <Link
              key={q.id}
              href={`/question-bank/${q.id}`}
              className="focus-ring flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm hover:border-primary/40"
            >
              <span className="truncate">{q.leadIn}</span>
              <Badge tone={difficultyTone(q.difficulty)}>{q.difficulty}</Badge>
            </Link>
          ))}
          {topic.questions.length === 0 && (
            <p className="text-sm text-muted-foreground">No questions in this topic yet.</p>
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <BookOpen size={15} className="text-primary" /> Your notes ({topic.notes.length})
        </h2>
        <div className="space-y-2">
          {topic.notes.map((n) => (
            <Link
              key={n.id}
              href={`/notes/${n.id}`}
              className="focus-ring block rounded-lg border border-border bg-surface px-4 py-2.5 text-sm hover:border-primary/40"
            >
              {n.title}
            </Link>
          ))}
          {topic.notes.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No notes linked to this topic yet.{" "}
              <Link href="/notes/new" className="text-primary hover:underline">
                Create one
              </Link>
            </p>
          )}
        </div>
      </section>

      {topic.guidelines.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck size={15} className="text-primary" /> NICE guidance
          </h2>
          <div className="space-y-2">
            {topic.guidelines.map((g) => (
              <Link
                key={g.id}
                href={`/guidelines/${g.id}`}
                className="focus-ring block rounded-lg border border-border bg-surface px-4 py-2.5 text-sm hover:border-primary/40"
              >
                {g.referenceCode} — {g.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      {mlaContents.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Map size={15} className="text-primary" /> GMC MLA mapping
          </h2>
          <div className="flex flex-wrap gap-2">
            {mlaContents.map((m) => (
              <Badge key={m.id} tone="accent">
                {m.code} — {m.title}
              </Badge>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 text-center">
      <p className="text-xl font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
