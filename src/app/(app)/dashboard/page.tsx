import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getTodayStats,
  getOverviewStats,
  getWeakAreas,
  getSpecialtyPerformance,
} from "@/lib/stats";
import {
  Flame,
  Clock,
  Target,
  ListChecks,
  TrendingDown,
  History,
  Flag,
  XCircle,
  ArrowRight,
  Shuffle,
  Eye,
} from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user.id;
  const userName = session!.user.name?.split(" ")[0] ?? "there";

  const [today, overview, weakAreas, specialties, lastSession, incorrectCount, flaggedCount] =
    await Promise.all([
      getTodayStats(userId),
      getOverviewStats(userId),
      getWeakAreas(userId, 3),
      getSpecialtyPerformance(userId),
      prisma.revisionSession.findFirst({
        where: { userId, completedAt: null },
        orderBy: { startedAt: "desc" },
      }),
      prisma.questionAttempt.count({ where: { userId, isCorrect: false } }),
      prisma.bookmark.count({ where: { userId, type: "QUESTION" } }),
    ]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome back, {userName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here&apos;s where your revision stands today.
        </p>
      </div>

      {/* Today's Revision */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
          Today&apos;s Revision
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile icon={ListChecks} label="Completed today" value={today.completedToday} />
          <StatTile icon={Target} label="Accuracy today" value={`${today.accuracyToday}%`} />
          <StatTile icon={Clock} label="Study time" value={`${today.studyMinutesToday}m`} />
          <StatTile icon={Flame} label="Current streak" value={`${today.streak}d`} accent />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Performance */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Performance"
            subtitle="Overall accuracy and progress through your bank."
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <MiniStat label="Overall accuracy" value={`${overview.accuracy}%`} />
            <MiniStat label="Answered" value={overview.questionsAnswered} />
            <MiniStat label="Remaining" value={overview.questionsRemaining} />
            <MiniStat label="Flagged" value={overview.flaggedCount} />
          </div>

          <div className="mt-6 space-y-3">
            {specialties
              .filter((s) => s.questionCount > 0)
              .map((s) => (
                <div key={s.id} className="flex items-center gap-3">
                  <span className="w-36 flex-none truncate text-sm">{s.name}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${s.accuracy}%` }}
                    />
                  </div>
                  <span className="w-10 flex-none text-right text-xs text-muted-foreground">
                    {s.attempted > 0 ? `${s.accuracy}%` : "—"}
                  </span>
                </div>
              ))}
          </div>
        </Card>

        {/* Weak Areas */}
        <Card>
          <CardHeader
            title="Weak Areas"
            subtitle="Topics where you're underperforming."
            action={<TrendingDown size={16} className="text-danger" />}
          />
          {weakAreas.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Answer more questions to surface your weak areas.
            </p>
          ) : (
            <div className="space-y-2">
              {weakAreas.map((w) => (
                <Link
                  key={w.id}
                  href={`/question-bank?specialty=${w.slug}`}
                  className="focus-ring flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm transition-colors hover:border-danger/40 hover:bg-danger-tint"
                >
                  <span className="font-medium">{w.name}</span>
                  <Badge tone="danger">{w.accuracy}%</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Continue Revision */}
        <Card>
          <CardHeader title="Continue Revision" action={<History size={16} className="text-muted-foreground" />} />
          <div className="space-y-2">
            {lastSession && (
              <Link
                href={`/practice/session/${lastSession.id}`}
                className="focus-ring flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-surface-muted"
              >
                <span>Continue last session</span>
                <ArrowRight size={15} className="text-muted-foreground" />
              </Link>
            )}
            <Link
              href="/bookmarks"
              className="focus-ring flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-surface-muted"
            >
              <span className="flex items-center gap-2">
                <Flag size={14} /> Flagged questions
              </span>
              <Badge tone="warning">{flaggedCount}</Badge>
            </Link>
            <Link
              href="/question-bank?status=incorrect"
              className="focus-ring flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-surface-muted"
            >
              <span className="flex items-center gap-2">
                <XCircle size={14} /> Incorrect questions
              </span>
              <Badge tone="danger">{incorrectCount}</Badge>
            </Link>
          </div>
        </Card>

        {/* Quick Start */}
        <Card>
          <CardHeader title="Quick Start" />
          <div className="grid grid-cols-2 gap-2.5">
            <QuickLink href="/practice" icon={Shuffle} label="10 Random Questions" />
            <QuickLink href="/practice" icon={Shuffle} label="20 Random Questions" />
            <QuickLink href="/practice" icon={Eye} label="Unseen Questions" />
            <QuickLink href="/practice" icon={TrendingDown} label="Weak Areas" />
          </div>
          <Link
            href="/practice"
            className="focus-ring mt-3 flex items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            Open Practice
            <ArrowRight size={15} />
          </Link>
        </Card>
      </div>
    </div>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <Icon size={16} className={accent ? "text-warning" : "text-primary"} />
      <p className="mt-2 text-xl font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-lg font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ComponentType<{ size?: number }>;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="focus-ring flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-surface-muted"
    >
      <Icon size={14} />
      {label}
    </Link>
  );
}
