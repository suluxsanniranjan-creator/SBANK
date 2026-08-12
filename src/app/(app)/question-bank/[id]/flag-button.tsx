"use client";

import { useState, useTransition } from "react";
import { Flag } from "lucide-react";
import { toggleFlag } from "../../practice/actions";

export function FlagButton({
  questionId,
  initialFlagged,
}: {
  questionId: string;
  initialFlagged: boolean;
}) {
  const [flagged, setFlagged] = useState(initialFlagged);
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          setFlagged((f) => !f);
          await toggleFlag(questionId);
        })
      }
      className={`focus-ring flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
        flagged ? "bg-warning-tint text-warning" : "border border-border-strong hover:bg-surface-muted"
      }`}
    >
      <Flag size={13} fill={flagged ? "currentColor" : "none"} />
      {flagged ? "Flagged" : "Flag"}
    </button>
  );
}
