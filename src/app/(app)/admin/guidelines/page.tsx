import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { createGuidelineAction, deleteGuidelineAction } from "../actions";

export default async function AdminGuidelinesPage() {
  const [guidelines, specialties] = await Promise.all([
    prisma.guideline.findMany({ orderBy: { title: "asc" }, include: { specialty: true } }),
    prisma.specialty.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <div className="rounded-xl border border-border bg-surface p-5">
        <h2 className="mb-3 text-sm font-semibold">Add a guideline reference</h2>
        <form action={createGuidelineAction} className="space-y-3">
          <input name="referenceCode" required placeholder="Reference code (e.g. NG106)" className="focus-ring w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm" />
          <input name="title" required placeholder="Guideline title" className="focus-ring w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm" />
          <input name="url" required type="url" placeholder="https://www.nice.org.uk/guidance/..." className="focus-ring w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm" />
          <textarea name="summary" required rows={3} placeholder="Short original summary (do not paste copyrighted text)" className="focus-ring w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm" />
          <textarea name="keyPoints" rows={3} placeholder={"Key points, one per line"} className="focus-ring w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm" />
          <div className="flex gap-2">
            <select name="specialtyId" className="focus-ring flex-1 rounded-lg border border-border bg-surface-muted px-2 py-2 text-xs">
              <option value="">No specialty</option>
              {specialties.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select name="status" defaultValue="CURRENT" className="focus-ring flex-1 rounded-lg border border-border bg-surface-muted px-2 py-2 text-xs">
              <option value="CURRENT">Current</option>
              <option value="UPDATED">Updated</option>
              <option value="WITHDRAWN">Withdrawn</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>
          <button type="submit" className="focus-ring w-full rounded-lg bg-primary py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover">
            Add guideline
          </button>
        </form>
      </div>

      <div className="space-y-2">
        {guidelines.map((g) => (
          <div key={g.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm">
            <div className="min-w-0">
              <p className="truncate font-medium">{g.referenceCode} — {g.title}</p>
              <div className="mt-1 flex items-center gap-1.5">
                <Badge tone="neutral">{g.status}</Badge>
                {g.specialty && <Badge tone="primary">{g.specialty.name}</Badge>}
              </div>
            </div>
            <form action={deleteGuidelineAction.bind(null, g.id)}>
              <button type="submit" className="flex-none text-xs text-danger hover:underline">Delete</button>
            </form>
          </div>
        ))}
        {guidelines.length === 0 && (
          <p className="text-sm text-muted-foreground">No guidelines added yet.</p>
        )}
      </div>
    </div>
  );
}
