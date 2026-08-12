"use client";

import { useTransition } from "react";
import { startPracticeSession } from "./actions";
import type { PracticeMode } from "@/lib/practice-engine";

export function QuickStartButton({
  icon,
  label,
  mode,
  count,
}: {
  icon: React.ReactNode;
  label: string;
  mode: PracticeMode;
  count: number;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(() => {
          startPracticeSession({ mode, count });
        })
      }
      className="focus-ring flex flex-col items-start gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-left text-sm font-medium transition-colors hover:border-primary/40 hover:bg-primary-tint disabled:opacity-60"
    >
      {icon}
      {pending ? "Starting…" : label}
    </button>
  );
}
