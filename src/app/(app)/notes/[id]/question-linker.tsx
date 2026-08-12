"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Search, X, Plus } from "lucide-react";
import { searchQuestionsForLink, linkQuestionToNote, unlinkQuestionFromNote } from "../actions";

type LinkedQuestion = { id: string; leadIn: string; specialtyName: string };

export function QuestionLinker({
  noteId,
  linked,
}: {
  noteId: string;
  linked: LinkedQuestion[];
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ id: string; leadIn: string; specialty: { name: string } }[]>([]);
  const [linkedIds, setLinkedIds] = useState(new Set(linked.map((l) => l.id)));
  const [pending, startTransition] = useTransition();

  async function handleSearch(q: string) {
    setQuery(q);
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    const res = await searchQuestionsForLink(q);
    setResults(res);
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h3 className="mb-3 text-sm font-semibold">
        Related SBank Questions: {linkedIds.size}
      </h3>

      {linkedIds.size > 0 && (
        <ul className="mb-4 space-y-1.5">
          {linked
            .filter((l) => linkedIds.has(l.id))
            .map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-2 text-sm">
                <Link href={`/question-bank/${l.id}`} className="text-primary hover:underline">
                  {l.leadIn}
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    startTransition(async () => {
                      setLinkedIds((s) => {
                        const next = new Set(s);
                        next.delete(l.id);
                        return next;
                      });
                      await unlinkQuestionFromNote(noteId, l.id);
                    })
                  }
                  className="focus-ring text-muted-foreground hover:text-danger"
                >
                  <X size={14} />
                </button>
              </li>
            ))}
        </ul>
      )}

      <div className="relative">
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search questions to link…"
          className="focus-ring w-full rounded-lg border border-border bg-surface-muted py-2 pl-9 pr-3 text-sm"
        />
      </div>

      {results.length > 0 && (
        <ul className="mt-2 space-y-1">
          {results.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-surface-muted">
              <span className="truncate">
                {r.specialty.name} — {r.leadIn}
              </span>
              <button
                type="button"
                disabled={linkedIds.has(r.id) || pending}
                onClick={() =>
                  startTransition(async () => {
                    setLinkedIds((s) => new Set(s).add(r.id));
                    await linkQuestionToNote(noteId, r.id);
                  })
                }
                className="focus-ring flex items-center gap-1 rounded-md bg-primary-tint px-2 py-1 text-xs font-medium text-primary disabled:opacity-40"
              >
                <Plus size={12} />
                {linkedIds.has(r.id) ? "Linked" : "Link"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
