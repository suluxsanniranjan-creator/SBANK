"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deletePlanAction, type PlanWeek } from "./actions";

export function PlanView({ weeks, planId }: { weeks: PlanWeek[]; planId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      {weeks.map((week) => (
        <div key={week.weekNumber} className="rounded-xl border border-border bg-surface p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Week {week.weekNumber} — starting {week.startDate}
          </p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {week.days.map((d, i) => (
              <div key={i} className="rounded-lg border border-border bg-surface-muted px-3 py-2">
                <p className="text-xs font-semibold">{d.day}</p>
                <p className="text-sm">{d.topicName}</p>
                <p className="text-xs text-muted-foreground">{d.targetQuestions} questions</p>
              </div>
            ))}
          </div>
        </div>
      ))}
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => deletePlanAction(planId))}
        className="focus-ring flex items-center gap-1.5 text-xs text-muted-foreground hover:text-danger"
      >
        <Trash2 size={12} />
        Delete this plan
      </button>
    </div>
  );
}
