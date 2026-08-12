"use client";

import { useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { toggleNoteBookmark } from "../actions";

export function NoteBookmarkButton({
  noteId,
  initialBookmarked,
}: {
  noteId: string;
  initialBookmarked: boolean;
}) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          setBookmarked((b) => !b);
          await toggleNoteBookmark(noteId);
        })
      }
      className={`focus-ring flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
        bookmarked ? "bg-primary-tint text-primary" : "border border-border-strong hover:bg-surface-muted"
      }`}
    >
      <Bookmark size={13} fill={bookmarked ? "currentColor" : "none"} />
      {bookmarked ? "Bookmarked" : "Bookmark"}
    </button>
  );
}
