import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { ShieldCheck } from "lucide-react";

const STATUS_TONE: Record<string, "success" | "warning" | "danger" | "neutral"> = {
  CURRENT: "success",
  UPDATED: "warning",
  WITHDRAWN: "danger",
  UNKNOWN: "neutral",
};

export default async function GuidelinesPage() {
  const guidelines = await prisma.guideline.findMany({
    include: { specialty: true, topic: true },
    orderBy: { title: "asc" },
  });

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-2 flex items-center gap-2">
        <ShieldCheck size={20} className="text-primary" />
        <h1 className="text-2xl font-semibold tracking-tight">NICE / Guidelines</h1>
      </div>
      <p className="mb-6 text-sm text-muted-foreground">
        SBank stores references, summaries and update status for UK clinical
        guidance — never the full copyrighted guideline text. Always confirm
        current guidance on the official NICE website before relying on it
        clinically.
      </p>

      <div className="space-y-3">
        {guidelines.map((g) => (
          <Link
            key={g.id}
            href={`/guidelines/${g.id}`}
            className="focus-ring block rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
          >
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="font-semibold">{g.referenceCode}</span>
              <Badge tone={STATUS_TONE[g.status]}>{g.status}</Badge>
              {g.specialty && <Badge tone="primary">{g.specialty.name}</Badge>}
            </div>
            <p className="text-sm font-medium">{g.title}</p>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{g.summary}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Source: NICE · Last checked {formatDate(g.lastChecked)}
            </p>
          </Link>
        ))}
        {guidelines.length === 0 && (
          <p className="text-sm text-muted-foreground">No guideline references recorded yet.</p>
        )}
      </div>
    </div>
  );
}
