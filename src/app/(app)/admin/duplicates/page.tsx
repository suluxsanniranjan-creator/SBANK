import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { normalizeForDuplicateCheck } from "@/lib/dedupe";
import { adminDeleteQuestion } from "../actions";

function wordSet(text: string) {
  return new Set(normalizeForDuplicateCheck(text).split(" ").filter(Boolean));
}

function similarity(a: Set<string>, b: Set<string>) {
  const intersection = [...a].filter((w) => b.has(w)).length;
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : intersection / union;
}

export default async function AdminDuplicatesPage() {
  const questions = await prisma.question.findMany({
    where: { status: "PUBLISHED" },
    select: { id: true, stem: true, leadIn: true, specialty: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
  });

  const withSets = questions.map((q) => ({ ...q, words: wordSet(q.stem) }));
  const groups: { id: string; leadIn: string; specialtyName: string }[][] = [];
  const seen = new Set<string>();

  for (let i = 0; i < withSets.length; i++) {
    if (seen.has(withSets[i].id)) continue;
    const group = [withSets[i]];
    for (let j = i + 1; j < withSets.length; j++) {
      if (seen.has(withSets[j].id)) continue;
      if (similarity(withSets[i].words, withSets[j].words) >= 0.75) {
        group.push(withSets[j]);
        seen.add(withSets[j].id);
      }
    }
    if (group.length > 1) {
      seen.add(withSets[i].id);
      groups.push(
        group.map((g) => ({ id: g.id, leadIn: g.leadIn, specialtyName: g.specialty.name }))
      );
    }
  }

  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">
        Questions whose stems are highly similar (word-overlap ≥ 75%) are
        grouped below. Review each group and remove genuine duplicates.
      </p>
      {groups.length === 0 ? (
        <p className="text-sm text-muted-foreground">No likely duplicates detected.</p>
      ) : (
        <div className="space-y-4">
          {groups.map((group, i) => (
            <div key={i} className="rounded-xl border border-warning/30 bg-warning-tint p-4">
              <p className="mb-2 text-xs font-semibold text-warning">
                Potential duplicate group ({group.length} questions)
              </p>
              <div className="space-y-1.5">
                {group.map((q) => (
                  <div key={q.id} className="flex items-center justify-between gap-3 rounded-lg bg-surface px-3 py-2 text-sm">
                    <Link href={`/question-bank/${q.id}`} className="truncate hover:underline">
                      {q.specialtyName} — {q.leadIn}
                    </Link>
                    <form action={adminDeleteQuestion.bind(null, q.id)}>
                      <button type="submit" className="flex-none text-xs text-danger hover:underline">
                        Delete
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
