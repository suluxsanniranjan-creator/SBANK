"use client";

import { useActionState } from "react";
import { generatePlanAction } from "./actions";

type Topic = { id: string; name: string; specialty: { name: string } };

export function PlannerForm({ topics }: { topics: Topic[] }) {
  const [state, formAction, pending] = useActionState(generatePlanAction, undefined);

  const defaultExamDate = new Date();
  defaultExamDate.setMonth(defaultExamDate.getMonth() + 3);

  return (
    <form action={formAction} className="space-y-5 rounded-xl border border-border bg-surface p-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">Exam date</span>
          <input
            type="date"
            name="examDate"
            required
            defaultValue={defaultExamDate.toISOString().slice(0, 10)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">Study days / week</span>
          <select
            name="studyDaysPerWeek"
            defaultValue="5"
            className="focus-ring mt-1.5 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>
                {n} day{n === 1 ? "" : "s"}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">Questions / day target</span>
          <input
            type="number"
            name="questionsPerDayTarget"
            min={5}
            max={200}
            defaultValue={20}
            className="focus-ring mt-1.5 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm"
          />
        </label>
      </div>

      <div>
        <span className="text-xs font-medium text-muted-foreground">
          Priority topics (optional — these get extra weighting)
        </span>
        <div className="mt-2 grid max-h-48 grid-cols-2 gap-1.5 overflow-y-auto rounded-lg border border-border p-3 sm:grid-cols-3">
          {topics.map((t) => (
            <label key={t.id} className="flex items-center gap-1.5 text-xs">
              <input type="checkbox" name="priorityTopicIds" value={t.id} />
              {t.name}
            </label>
          ))}
        </div>
      </div>

      {state?.error && (
        <p className="rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="focus-ring w-full rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? "Generating…" : "Generate plan"}
      </button>
    </form>
  );
}
