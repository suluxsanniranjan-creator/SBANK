import Link from "next/link";
import { auth } from "@/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Library,
  NotebookPen,
  Map,
  TrendingUp,
  ArrowRight,
  GraduationCap,
} from "lucide-react";

export default async function Home() {
  const session = await auth();
  const primaryHref = session?.user ? "/dashboard" : "/register";
  const primaryLabel = session?.user ? "Go to Dashboard" : "Start Practising";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-16 items-center justify-between border-b border-border px-6 lg:px-10">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            S
          </span>
          <span className="text-lg font-semibold tracking-tight">SBank</span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {session?.user ? (
            <Link
              href="/dashboard"
              className="focus-ring rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="focus-ring rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="focus-ring rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-[#0b1d1a] px-6 py-24 text-center lg:px-10">
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 25%, rgba(43,171,152,0.35), transparent 40%), radial-gradient(circle at 85% 75%, rgba(45,95,138,0.35), transparent 45%)",
          }}
        />
        <div className="relative mx-auto max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            SBank
          </h1>
          <p className="mt-3 text-xl font-medium text-white/90">
            Your medical knowledge. One bank.
          </p>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/60">
            Practise your questions. Organise your notes. Track your
            weaknesses. Revise against the UK medical curriculum — all in one
            place, built around your own question bank.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={primaryHref}
              className="focus-ring flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              {primaryLabel}
              <ArrowRight size={15} />
            </Link>
            <Link
              href={session?.user ? "/question-bank" : "/register"}
              className="focus-ring rounded-lg border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-white hover:bg-white/10"
            >
              Explore Question Bank
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto grid max-w-5xl gap-5 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
        <FeatureCard
          icon={Library}
          title="Your Questions"
          description="Import your own SBAs and build a personal question bank you fully control."
        />
        <FeatureCard
          icon={NotebookPen}
          title="Your Notes"
          description="Turn scattered revision notes into a searchable, linkable medical knowledge base."
        />
        <FeatureCard
          icon={Map}
          title="UK-Focused"
          description="Organise revision around the GMC MLA content map and UK clinical guidance."
        />
        <FeatureCard
          icon={TrendingUp}
          title="Smarter Revision"
          description="Use real performance data — not guesswork — to focus on what you actually need to learn."
        />
      </section>

      <section className="border-t border-border bg-surface-muted px-6 py-16 lg:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <GraduationCap size={28} className="mx-auto text-primary" />
          <h2 className="mt-3 text-2xl font-semibold tracking-tight">
            Built for how you actually revise
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Weighted randomisation, weak-area detection, timed mock exams,
            and a revision planner that adapts to your performance — with
            every question and note kept fully under your control.
          </p>
          <Link
            href={primaryHref}
            className="focus-ring mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            {session?.user ? "Continue to Dashboard" : "Create your free account"}
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <footer className="mt-auto border-t border-border px-6 py-8 text-center text-xs text-muted-foreground lg:px-10">
        <p>
          SBank is an independent educational project and is not affiliated
          with, or endorsed by, the GMC, NICE, or any commercial question
          bank provider.
        </p>
        <p className="mt-1">© {new Date().getFullYear()} SBank.</p>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary-tint text-primary">
        <Icon size={18} />
      </span>
      <h3 className="mt-3 text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}
