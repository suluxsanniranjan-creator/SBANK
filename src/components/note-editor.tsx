"use client";

import { useRef, useState } from "react";
import { renderMarkdown } from "@/lib/markdown";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Table as TableIcon,
  Highlighter,
  Eye,
  Pencil,
} from "lucide-react";

const TOOLBAR = [
  { icon: Heading2, label: "Heading", wrap: (s: string) => `## ${s || "Heading"}` },
  { icon: Heading3, label: "Subheading", wrap: (s: string) => `### ${s || "Subheading"}` },
  { icon: Bold, label: "Bold", wrap: (s: string) => `**${s || "bold text"}**` },
  { icon: Italic, label: "Italic", wrap: (s: string) => `*${s || "italic text"}*` },
  { icon: Highlighter, label: "Highlight", wrap: (s: string) => `==${s || "highlight"}==` },
  { icon: List, label: "Bullet list", wrap: (s: string) => `- ${s || "list item"}` },
  { icon: ListOrdered, label: "Numbered list", wrap: (s: string) => `1. ${s || "list item"}` },
  { icon: Quote, label: "Callout", wrap: (s: string) => `> ${s || "Key point"}` },
  {
    icon: TableIcon,
    label: "Table",
    wrap: () => `| Column 1 | Column 2 |\n| - | - |\n| Value | Value |`,
  },
];

export function NoteEditor({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [mode, setMode] = useState<"write" | "preview">("write");
  const ref = useRef<HTMLTextAreaElement>(null);

  function applyWrap(wrap: (selected: string) => string) {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    const replacement = wrap(selected);
    const next = value.slice(0, start) + replacement + value.slice(end);
    setValue(next);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = start + replacement.length;
    });
  }

  return (
    <div className="rounded-lg border border-border">
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-surface-muted px-2 py-1.5">
        {TOOLBAR.map((tool) => (
          <button
            key={tool.label}
            type="button"
            title={tool.label}
            onClick={() => applyWrap(tool.wrap)}
            className="focus-ring rounded-md p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
          >
            <tool.icon size={15} />
          </button>
        ))}
        <div className="ml-auto flex gap-1">
          <button
            type="button"
            onClick={() => setMode("write")}
            className={`focus-ring flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${
              mode === "write" ? "bg-surface text-foreground" : "text-muted-foreground"
            }`}
          >
            <Pencil size={12} /> Write
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            className={`focus-ring flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${
              mode === "preview" ? "bg-surface text-foreground" : "text-muted-foreground"
            }`}
          >
            <Eye size={12} /> Preview
          </button>
        </div>
      </div>

      {mode === "write" ? (
        <textarea
          ref={ref}
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={16}
          placeholder={"# Heart Failure\n\n## Definition\n\n## Causes\n\n## Clinical presentation\n\n## Investigations\n\n## Management\n\n## Red flags\n\n## Exam pearls"}
          className="focus-ring w-full resize-y rounded-b-lg bg-surface px-4 py-3 font-mono text-sm leading-relaxed"
        />
      ) : (
        <div
          className="note-content min-h-[24rem] rounded-b-lg bg-surface px-4 py-3 text-sm"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(value) || "<p class='text-muted-foreground'>Nothing to preview yet.</p>" }}
        />
      )}
    </div>
  );
}
