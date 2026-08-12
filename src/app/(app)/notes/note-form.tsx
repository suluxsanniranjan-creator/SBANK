"use client";

import { NoteEditor } from "@/components/note-editor";

type Specialty = { id: string; name: string };
type System = { id: string; name: string };
type Topic = { id: string; name: string; specialty: { name: string } };

export function NoteForm({
  action,
  specialties,
  systems,
  topics,
  initial,
}: {
  action: (formData: FormData) => void;
  specialties: Specialty[];
  systems: System[];
  topics: Topic[];
  initial?: {
    title: string;
    content: string;
    specialtyId: string | null;
    systemId: string | null;
    topicId: string | null;
    tags: string[];
  };
}) {
  return (
    <form action={action} className="space-y-5">
      <label className="block">
        <span className="text-xs font-medium text-muted-foreground">Title</span>
        <input
          name="title"
          required
          defaultValue={initial?.title ?? ""}
          placeholder="e.g. Heart Failure"
          className="focus-ring mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-lg font-medium"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">Specialty</span>
          <select
            name="specialtyId"
            defaultValue={initial?.specialtyId ?? ""}
            className="focus-ring mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">None</option>
            {specialties.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">System</span>
          <select
            name="systemId"
            defaultValue={initial?.systemId ?? ""}
            className="focus-ring mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">None</option>
            {systems.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">Topic</span>
          <select
            name="topicId"
            defaultValue={initial?.topicId ?? ""}
            className="focus-ring mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">None</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.specialty.name} — {t.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="text-xs font-medium text-muted-foreground">Tags (comma separated)</span>
        <input
          name="tags"
          defaultValue={initial?.tags.join(", ") ?? ""}
          className="focus-ring mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
        />
      </label>

      <div>
        <span className="text-xs font-medium text-muted-foreground">Content</span>
        <div className="mt-1.5">
          <NoteEditor name="content" defaultValue={initial?.content} />
        </div>
      </div>

      <button
        type="submit"
        className="focus-ring w-full rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
      >
        Save note
      </button>
    </form>
  );
}
