import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { GlobalSearchBox } from "@/components/layout/global-search-box";
import { FileQuestion, NotebookPen, Network, ShieldCheck, Map } from "lucide-react";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const session = await auth();
  const userId = session!.user.id;
  const query = (q ?? "").trim();

  if (!query) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <p className="text-sm text-muted-foreground">Search across your whole knowledge base.</p>
        <div className="mt-4">
          <GlobalSearchBox />
        </div>
      </div>
    );
  }

  const [questions, notes, topics, guidelines, mlaContents] = await Promise.all([
    prisma.question.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { stem: { contains: query, mode: "insensitive" } },
          { leadIn: { contains: query, mode: "insensitive" } },
          { tags: { some: { tag: { name: { contains: query, mode: "insensitive" } } } } },
        ],
      },
      include: { specialty: true },
      take: 15,
    }),
    prisma.note.findMany({
      where: {
        userId,
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { content: { contains: query, mode: "insensitive" } },
        ],
      },
      take: 15,
    }),
    prisma.topic.findMany({
      where: { name: { contains: query, mode: "insensitive" } },
      include: { specialty: true },
      take: 10,
    }),
    prisma.guideline.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { referenceCode: { contains: query, mode: "insensitive" } },
        ],
      },
      take: 10,
    }),
    prisma.mLAContent.findMany({
      where: { title: { contains: query, mode: "insensitive" } },
      take: 10,
    }),
  ]);

  const totalResults = questions.length + notes.length + topics.length + guidelines.length + mlaContents.length;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <GlobalSearchBox />
      </div>
      <p className="mb-6 text-sm text-muted-foreground">
        {totalResults} result{totalResults === 1 ? "" : "s"} for &ldquo;{query}&rdquo;
      </p>

      <ResultSection icon={FileQuestion} title="Questions" count={questions.length}>
        {questions.map((q) => (
          <Link key={q.id} href={`/question-bank/${q.id}`} className="focus-ring block rounded-lg border border-border bg-surface px-4 py-2.5 text-sm hover:border-primary/40">
            <Badge tone="primary" className="mr-2">{q.specialty.name}</Badge>
            {q.leadIn}
          </Link>
        ))}
      </ResultSection>

      <ResultSection icon={NotebookPen} title="Notes" count={notes.length}>
        {notes.map((n) => (
          <Link key={n.id} href={`/notes/${n.id}`} className="focus-ring block rounded-lg border border-border bg-surface px-4 py-2.5 text-sm hover:border-primary/40">
            {n.title}
          </Link>
        ))}
      </ResultSection>

      <ResultSection icon={Network} title="Topics" count={topics.length}>
        {topics.map((t) => (
          <Link key={t.id} href={`/topics/${t.slug}`} className="focus-ring block rounded-lg border border-border bg-surface px-4 py-2.5 text-sm hover:border-primary/40">
            {t.specialty.name} — {t.name}
          </Link>
        ))}
      </ResultSection>

      <ResultSection icon={ShieldCheck} title="Guidelines" count={guidelines.length}>
        {guidelines.map((g) => (
          <Link key={g.id} href={`/guidelines/${g.id}`} className="focus-ring block rounded-lg border border-border bg-surface px-4 py-2.5 text-sm hover:border-primary/40">
            {g.referenceCode} — {g.title}
          </Link>
        ))}
      </ResultSection>

      <ResultSection icon={Map} title="MLA content" count={mlaContents.length}>
        {mlaContents.map((m) => (
          <div key={m.id} className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm">
            {m.code} — {m.title}
          </div>
        ))}
      </ResultSection>

      {totalResults === 0 && (
        <p className="text-sm text-muted-foreground">No results. Try a different search term.</p>
      )}
    </div>
  );
}

function ResultSection({
  icon: Icon,
  title,
  count,
  children,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  if (count === 0) return null;
  return (
    <section className="mb-6">
      <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
        <Icon size={15} className="text-primary" />
        {title}
        <span className="text-xs font-normal text-muted-foreground">{count}</span>
      </h2>
      <div className="space-y-1.5">{children}</div>
    </section>
  );
}
