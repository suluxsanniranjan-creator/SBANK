import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import {
  createSpecialtyAction,
  createSystemAction,
  createTopicAction,
  createSourceAction,
  deleteTaxonomyItem,
} from "../actions";

export default async function AdminTaxonomyPage() {
  const [specialties, systems, topics, sources] = await Promise.all([
    prisma.specialty.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { questions: true } } } }),
    prisma.system.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { questions: true } } } }),
    prisma.topic.findMany({ orderBy: { name: "asc" }, include: { specialty: true, _count: { select: { questions: true } } } }),
    prisma.source.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <TaxonomySection title="Specialties">
        <form action={createSpecialtyAction} className="flex gap-2">
          <input name="name" required placeholder="New specialty" className="focus-ring flex-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm" />
          <button type="submit" className="focus-ring rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Add</button>
        </form>
        <ul className="mt-3 space-y-1.5">
          {specialties.map((s) => (
            <li key={s.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-1.5 text-sm">
              <span>{s.name} <span className="text-xs text-muted-foreground">({s._count.questions})</span></span>
              <DeleteButton kind="specialty" id={s.id} />
            </li>
          ))}
        </ul>
      </TaxonomySection>

      <TaxonomySection title="Systems">
        <form action={createSystemAction} className="flex gap-2">
          <input name="name" required placeholder="New system" className="focus-ring flex-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm" />
          <button type="submit" className="focus-ring rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Add</button>
        </form>
        <ul className="mt-3 space-y-1.5">
          {systems.map((s) => (
            <li key={s.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-1.5 text-sm">
              <span>{s.name} <span className="text-xs text-muted-foreground">({s._count.questions})</span></span>
              <DeleteButton kind="system" id={s.id} />
            </li>
          ))}
        </ul>
      </TaxonomySection>

      <TaxonomySection title="Topics">
        <form action={createTopicAction} className="space-y-2">
          <input name="name" required placeholder="New topic" className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-sm" />
          <div className="flex gap-2">
            <select name="specialtyId" required className="focus-ring flex-1 rounded-lg border border-border bg-surface px-2 py-1.5 text-xs">
              <option value="">Specialty…</option>
              {specialties.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select name="systemId" className="focus-ring flex-1 rounded-lg border border-border bg-surface px-2 py-1.5 text-xs">
              <option value="">System (optional)</option>
              {systems.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <button type="submit" className="focus-ring rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Add</button>
          </div>
        </form>
        <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto">
          {topics.map((t) => (
            <li key={t.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-1.5 text-sm">
              <span>{t.name} <Badge tone="neutral">{t.specialty.name}</Badge> <span className="text-xs text-muted-foreground">({t._count.questions})</span></span>
              <DeleteButton kind="topic" id={t.id} />
            </li>
          ))}
        </ul>
      </TaxonomySection>

      <TaxonomySection title="Sources">
        <form action={createSourceAction} className="space-y-2">
          <input name="name" required placeholder="New source" className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-sm" />
          <div className="flex gap-2">
            <select name="type" className="focus-ring flex-1 rounded-lg border border-border bg-surface px-2 py-1.5 text-xs">
              <option value="SBANK">SBank</option>
              <option value="PERSONAL">Personal</option>
              <option value="IMPORTED">Imported</option>
              <option value="AI_GENERATED">AI generated</option>
              <option value="NICE">NICE</option>
              <option value="GMC">GMC</option>
              <option value="OTHER">Other</option>
            </select>
            <input name="url" placeholder="URL (optional)" className="focus-ring flex-1 rounded-lg border border-border bg-surface px-2 py-1.5 text-xs" />
            <button type="submit" className="focus-ring rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Add</button>
          </div>
        </form>
        <ul className="mt-3 space-y-1.5">
          {sources.map((s) => (
            <li key={s.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-1.5 text-sm">
              <span>{s.name} <Badge tone="neutral">{s.type}</Badge></span>
              <DeleteButton kind="source" id={s.id} />
            </li>
          ))}
        </ul>
      </TaxonomySection>
    </div>
  );
}

function TaxonomySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      {children}
    </div>
  );
}

function DeleteButton({ kind, id }: { kind: "specialty" | "system" | "topic" | "source"; id: string }) {
  return (
    <form action={deleteTaxonomyItem.bind(null, kind, id)}>
      <button type="submit" className="text-xs text-danger hover:underline">
        Remove
      </button>
    </form>
  );
}
