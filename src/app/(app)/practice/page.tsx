import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader } from "@/components/ui/card";
import { QuickStartButton } from "./quick-start-button";
import { startCustomSession } from "./actions";
import {
  Shuffle,
  Eye,
  XCircle,
  Flag,
  TrendingDown,
  ListFilter,
  Clock,
  Sliders,
} from "lucide-react";

export default async function PracticePage() {
  const session = await auth();
  const userId = session!.user.id;

  const [specialties, topics] = await Promise.all([
    prisma.specialty.findMany({ orderBy: { name: "asc" } }),
    prisma.topic.findMany({
      orderBy: { name: "asc" },
      include: { specialty: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Practice</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a mode, or launch a quick session below.
        </p>
      </div>

      <Card>
        <CardHeader
          title="Quick Start"
          subtitle="Jump straight into a session using smart, weighted randomisation."
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <QuickStartButton
            icon={<Shuffle size={17} className="text-primary" />}
            label="10 Random"
            mode="RANDOM"
            count={10}
          />
          <QuickStartButton
            icon={<Shuffle size={17} className="text-primary" />}
            label="20 Random"
            mode="RANDOM"
            count={20}
          />
          <QuickStartButton
            icon={<Shuffle size={17} className="text-primary" />}
            label="40 Random"
            mode="RANDOM"
            count={40}
          />
          <QuickStartButton
            icon={<Eye size={17} className="text-primary" />}
            label="Unseen Questions"
            mode="UNSEEN"
            count={20}
          />
          <QuickStartButton
            icon={<XCircle size={17} className="text-primary" />}
            label="Incorrect Questions"
            mode="INCORRECT"
            count={20}
          />
          <QuickStartButton
            icon={<Flag size={17} className="text-primary" />}
            label="Flagged Questions"
            mode="FLAGGED"
            count={20}
          />
          <QuickStartButton
            icon={<TrendingDown size={17} className="text-primary" />}
            label="Weak Areas"
            mode="WEAK_AREAS"
            count={20}
          />
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Timed Exam"
          subtitle="A balanced mock examination across your question bank."
        />
        <form action={startCustomSession} className="grid gap-4 sm:grid-cols-3">
          <input type="hidden" name="mode" value="TIMED_EXAM" />
          <input type="hidden" name="strategy" value="EXAM_BALANCED" />
          <Field label="Questions">
            <select
              name="count"
              defaultValue="50"
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              {[20, 40, 50, 60, 100].map((n) => (
                <option key={n} value={n}>
                  {n} questions
                </option>
              ))}
            </select>
          </Field>
          <Field label="Time limit">
            <select
              name="timeLimitMinutes"
              defaultValue="60"
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              {[20, 30, 45, 60, 90, 120].map((n) => (
                <option key={n} value={n}>
                  {n} minutes
                </option>
              ))}
            </select>
          </Field>
          <div className="flex items-end">
            <button
              type="submit"
              className="focus-ring flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              <Clock size={15} />
              Start mock exam
            </button>
          </div>
        </form>
        <p className="mt-3 text-xs text-muted-foreground">
          Explanations are hidden until you finish. SBank-generated exams are
          aligned to your own question bank — not an official GMC examination.
        </p>
      </Card>

      <Card>
        <CardHeader
          title="Custom Session"
          subtitle="Build a session from specialty, topic, difficulty and randomisation strategy."
          action={<Sliders size={16} className="text-muted-foreground" />}
        />
        <form action={startCustomSession} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <input type="hidden" name="mode" value="CUSTOM" />
          <Field label="Specialty">
            <select
              name="specialtyId"
              defaultValue=""
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="">All specialties</option>
              {specialties.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Topic">
            <select
              name="topicId"
              defaultValue=""
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="">All topics</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.specialty.name} — {t.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Difficulty">
            <select
              name="difficulty"
              defaultValue=""
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="">Any difficulty</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </Field>
          <Field label="Number of questions">
            <input
              type="number"
              name="count"
              min={1}
              max={200}
              defaultValue={20}
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </Field>
          <Field label="Randomisation">
            <select
              name="strategy"
              defaultValue="SMART_RANDOM"
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="SMART_RANDOM">Smart random (adaptive)</option>
              <option value="PURE_RANDOM">Pure random</option>
              <option value="EXAM_BALANCED">Exam balanced</option>
            </select>
          </Field>
          <div className="flex items-end">
            <button
              type="submit"
              className="focus-ring flex w-full items-center justify-center gap-2 rounded-lg border border-border-strong bg-surface-muted py-2.5 text-sm font-medium hover:bg-surface"
            >
              <ListFilter size={15} />
              Start custom session
            </button>
          </div>
        </form>
      </Card>

      <p className="text-xs text-muted-foreground">
        Signed in as {session!.user.email}. Session data is stored per-account
        in your SBank database — {userId ? "your progress is being tracked." : ""}
      </p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
