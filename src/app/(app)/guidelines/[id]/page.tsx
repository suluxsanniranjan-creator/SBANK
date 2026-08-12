import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { GuidelineExternalLink } from "@/components/guideline-external-link";
import { formatDate } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

const STATUS_TONE: Record<string, "success" | "warning" | "danger" | "neutral"> = {
  CURRENT: "success",
  UPDATED: "warning",
  WITHDRAWN: "danger",
  UNKNOWN: "neutral",
};

export default async function GuidelineDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const guideline = await prisma.guideline.findUnique({
    where: { id },
    include: {
      specialty: true,
      topic: true,
      source: true,
      questionLinks: { include: { question: true } },
    },
  });
  if (!guideline) notFound();

  const staleWarning =
    guideline.status === "UPDATED" || guideline.status === "UNKNOWN";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-lg font-semibold">{guideline.referenceCode}</span>
        <Badge tone={STATUS_TONE[guideline.status]}>{guideline.status}</Badge>
        {guideline.specialty && <Badge tone="primary">{guideline.specialty.name}</Badge>}
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">{guideline.title}</h1>

      {staleWarning && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-warning/30 bg-warning-tint px-3 py-2 text-sm text-warning">
          <AlertTriangle size={15} className="mt-0.5 flex-none" />
          Guidance may have changed. Verify against the current NICE
          publication before relying on this clinically.
        </div>
      )}

      <div className="mt-6 rounded-xl border border-border bg-surface p-6">
        <p className="text-sm leading-relaxed">{guideline.summary}</p>

        {guideline.keyPoints.length > 0 && (
          <div className="mt-4">
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Key points
            </h3>
            <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
              {guideline.keyPoints.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>Source: NICE</span>
          {guideline.publishedDate && <span>Published {formatDate(guideline.publishedDate)}</span>}
          <span>Last checked {formatDate(guideline.lastChecked)}</span>
          <GuidelineExternalLink url={guideline.url} />
        </div>
      </div>

      {guideline.questionLinks.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-semibold">Related SBank questions</h2>
          <div className="space-y-2">
            {guideline.questionLinks.map((l) => (
              <Link
                key={l.question.id}
                href={`/question-bank/${l.question.id}`}
                className="focus-ring block rounded-lg border border-border bg-surface px-4 py-2.5 text-sm hover:border-primary/40"
              >
                {l.question.leadIn}
              </Link>
            ))}
          </div>
        </section>
      )}

      <p className="mt-6 text-xs text-muted-foreground">
        SBank is an independent educational project and is not affiliated
        with NICE. This record is a summary reference only — always consult
        the official guideline for clinical decision-making.
      </p>
    </div>
  );
}
