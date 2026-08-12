import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { formatPercent } from "@/lib/utils";
import { Map, AlertCircle } from "lucide-react";

export default async function MLAMapPage() {
  const session = await auth();
  const userId = session!.user.id;

  const domains = await prisma.mLADomain.findMany({
    include: {
      contents: {
        include: {
          specialty: true,
          questionMappings: {
            include: {
              question: {
                include: { attempts: { where: { userId }, select: { isCorrect: true } } },
              },
            },
          },
        },
      },
    },
  });

  const specialties = await prisma.specialty.findMany({
    include: {
      mlaContents: true,
      questions: { where: { status: "PUBLISHED" }, select: { id: true } },
      notes: { where: { userId }, select: { id: true } },
    },
    orderBy: { name: "asc" },
  });

  const currentVersion = domains[0]?.version ?? "2026";

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-2 flex items-center gap-2">
        <Map size={20} className="text-primary" />
        <h1 className="text-2xl font-semibold tracking-tight">GMC MLA Content Map</h1>
      </div>
      <p className="mb-1 text-sm text-muted-foreground">
        Content map version <strong>{currentVersion}</strong> (effective for
        assessments from September 2026 onwards). This is a living external
        reference — mappings should be revised whenever the GMC publishes an
        update.
      </p>
      <div className="mb-6 mt-3 flex items-start gap-2 rounded-lg border border-warning/30 bg-warning-tint px-3 py-2 text-xs text-warning">
        <AlertCircle size={14} className="mt-0.5 flex-none" />
        SBank is an independent educational project and is not affiliated
        with, or endorsed by, the GMC. Coverage below reflects mappings made
        within this SBank instance, not an official GMC assessment.
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {specialties.map((s) => {
          const mappedQuestionCount = s.mlaContents.length;
          const coverage = formatPercent(
            Math.min(mappedQuestionCount, s.questions.length),
            s.questions.length || 1
          );
          return (
            <Link
              key={s.id}
              href={`/topics?specialty=${s.slug}`}
              className="focus-ring rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
            >
              <p className="font-semibold">{s.name}</p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${coverage}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Coverage: {coverage}%
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <span>{s.questions.length} questions</span>
                <span>{s.notes.length} notes</span>
              </div>
            </Link>
          );
        })}
      </div>

      <section className="mt-10">
        <h2 className="mb-3 text-sm font-semibold">Content map by domain</h2>
        <div className="space-y-4">
          {domains.map((domain) => (
            <div key={domain.id} className="rounded-xl border border-border bg-surface p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">{domain.name}</h3>
                <Badge tone="neutral">v{domain.version}</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {domain.contents.map((c) => {
                  const attempts = c.questionMappings.flatMap((m) => m.question.attempts);
                  const correct = attempts.filter((a) => a.isCorrect).length;
                  const accuracy = attempts.length > 0 ? formatPercent(correct, attempts.length) : null;
                  return (
                    <Badge key={c.id} tone={accuracy !== null && accuracy < 70 ? "danger" : "accent"}>
                      {c.title}
                      {c.questionMappings.length > 0 && ` · ${c.questionMappings.length}q`}
                      {accuracy !== null && ` · ${accuracy}%`}
                    </Badge>
                  );
                })}
                {domain.contents.length === 0 && (
                  <p className="text-xs text-muted-foreground">No content mapped yet.</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
