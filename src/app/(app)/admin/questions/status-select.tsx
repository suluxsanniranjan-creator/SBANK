"use client";

import { useTransition } from "react";
import { setQuestionStatus } from "../actions";

export function StatusSelect({
  questionId,
  status,
}: {
  questionId: string;
  status: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <select
      defaultValue={status}
      disabled={pending}
      onChange={(e) =>
        startTransition(() => {
          setQuestionStatus(
            questionId,
            e.target.value as "DRAFT" | "PUBLISHED" | "ARCHIVED"
          );
        })
      }
      className="focus-ring rounded-md border border-border bg-surface-muted px-2 py-1 text-xs"
    >
      <option value="DRAFT">Draft</option>
      <option value="PUBLISHED">Published</option>
      <option value="ARCHIVED">Archived</option>
    </select>
  );
}
