import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma, Difficulty } from "@/generated/prisma/client";
import { Badge, difficultyTone, statusTone } from "@/components/ui/badge";
import { deriveQuestionStatus } from "@/lib/question-status";
import { Plus, Upload, Flag } from "lucide-react";

const PAGE_SIZE = 20;

export default async function QuestionBankPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const session = await auth();
  const userId = session!.user.id;

  const [specialties, systems, topics, sources] = await Promise.all([
    prisma.specialty.findMany({ orderBy: { name: "asc" } }),
    prisma.system.findMany({ orderBy: { name: "asc" } }),
    prisma.topic.findMany({ orderBy: { name: "asc" } }),
    prisma.source.findMany({ orderBy: { name: "asc" } }),
  ]);

  const where: Prisma.QuestionWhereInput = { status: "PUBLISHED" };
  if (params.specialty) where.specialty = { slug: params.specialty };
  if (params.system) where.system = { slug: params.system };
  if (params.topic) where.topic = { slug: params.topic };
  if (params.difficulty) where.difficulty = params.difficulty as Difficulty;
  if (params.source) where.sourceId = params.source;
  if (params.q) {
    where.OR = [
      { stem: { contains: params.q, mode: "insensitive" } },
      { leadIn: { contains: params.q, mode: "insensitive" } },
    ];
  }

  const questions = await prisma.question.findMany({
    where,
    include: {
      specialty: true,
      topic: true,
      source: true,
      attempts: { where: { userId }, select: { isCorrect: true }, orderBy: { attemptedAt: "asc" } },
      bookmarks: { where: { userId, type: "QUESTION" }, select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  let withStatus = questions.map((q) => ({
    ...q,
    computedStatus: q.bookmarks.length > 0 && q.attempts.length === 0
      ? "FLAGGED"
      : deriveQuestionStatus(q.attempts),
    flagged: q.bookmarks.length > 0,
  }));

  if (params.status) {
    const statusParam = params.status.toUpperCase();
    withStatus = withStatus.filter((q) =>
      statusParam === "FLAGGED" ? q.flagged : q.computedStatus === statusParam
    );
  }

  const page = Math.max(1, Number(params.page ?? 1));
  const total = withStatus.length;
  const paged = withStatus.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const query = (overrides: Record<string, string | undefined>) => {
    const merged = { ...params, ...overrides };
    const usp = new URLSearchParams();
    Object.entries(merged).forEach(([k, v]) => {
      if (v) usp.set(k, v);
    });
    return `?${usp.toString()}`;
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Question Bank</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total} question{total === 1 ? "" : "s"} match your filters.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/question-bank/import"
            className="focus-ring flex items-center gap-2 rounded-lg border border-border-strong px-4 py-2 text-sm font-medium hover:bg-surface-muted"
          >
            <Upload size={15} />
            Import
          </Link>
          <Link
            href="/question-bank/new"
            className="focus-ring flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            <Plus size={15} />
            New question
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <form className="h-fit space-y-4 rounded-xl border border-border bg-surface p-4">
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search stem or lead-in…"
            className="focus-ring w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm"
          />
          <FilterSelect name="specialty" label="Specialty" defaultValue={params.specialty}>
            {specialties.map((s) => (
              <option key={s.id} value={s.slug}>
                {s.name}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect name="system" label="System" defaultValue={params.system}>
            {systems.map((s) => (
              <option key={s.id} value={s.slug}>
                {s.name}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect name="topic" label="Topic" defaultValue={params.topic}>
            {topics.map((t) => (
              <option key={t.id} value={t.slug}>
                {t.name}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect name="difficulty" label="Difficulty" defaultValue={params.difficulty}>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </FilterSelect>
          <FilterSelect name="source" label="Source" defaultValue={params.source}>
            {sources.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect name="status" label="Status" defaultValue={params.status}>
            <option value="unseen">Unseen</option>
            <option value="correct">Correct</option>
            <option value="incorrect">Incorrect</option>
            <option value="mastered">Mastered</option>
            <option value="flagged">Flagged</option>
          </FilterSelect>
          <button
            type="submit"
            className="focus-ring w-full rounded-lg bg-primary py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            Apply filters
          </button>
          <Link
            href="/question-bank"
            className="block text-center text-xs text-muted-foreground hover:underline"
          >
            Clear filters
          </Link>
        </form>

        <div className="space-y-2.5">
          {paged.length === 0 && (
            <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              No questions match these filters yet.
            </div>
          )}
          {paged.map((q) => (
            <Link
              key={q.id}
              href={`/question-bank/${q.id}`}
              className="focus-ring block rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/40"
            >
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge tone="primary">{q.specialty.name}</Badge>
                {q.topic && <Badge tone="neutral">{q.topic.name}</Badge>}
                <Badge tone={difficultyTone(q.difficulty)}>{q.difficulty}</Badge>
                <Badge tone={statusTone(q.computedStatus)}>{q.computedStatus}</Badge>
                {q.isDemo && <Badge tone="accent">Demo</Badge>}
                {q.flagged && <Flag size={13} className="text-warning" />}
              </div>
              <p className="line-clamp-2 text-sm leading-relaxed">{q.leadIn}</p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Source: {q.source?.name ?? "SBank"}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }).map((_, i) => (
            <Link
              key={i}
              href={query({ page: String(i + 1) })}
              className={`focus-ring rounded-lg px-3 py-1.5 text-sm ${
                page === i + 1
                  ? "bg-primary text-primary-foreground"
                  : "border border-border hover:bg-surface-muted"
              }`}
            >
              {i + 1}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterSelect({
  name,
  label,
  defaultValue,
  children,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <select
        name={name}
        defaultValue={defaultValue ?? ""}
        className="focus-ring mt-1 w-full rounded-lg border border-border bg-surface-muted px-2.5 py-1.5 text-sm"
      >
        <option value="">All</option>
        {children}
      </select>
    </label>
  );
}
