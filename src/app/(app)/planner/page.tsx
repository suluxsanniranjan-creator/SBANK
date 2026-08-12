import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PlannerForm } from "./planner-form";
import { PlanView } from "./plan-view";
import type { PlanWeek } from "./actions";

export default async function PlannerPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [topics, latestPlan] = await Promise.all([
    prisma.topic.findMany({
      orderBy: { name: "asc" },
      include: { specialty: true },
    }),
    prisma.revisionPlan.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold tracking-tight">Revision Planner</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Set your exam date and targets — SBank builds a weekly plan, weighted
        towards your priority topics and current weak areas.
      </p>

      <PlannerForm topics={topics} />

      {latestPlan && (
        <div className="mt-8">
          <h2 className="mb-3 text-sm font-semibold">
            Your plan — exam on{" "}
            {new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(latestPlan.examDate)}
          </h2>
          <PlanView weeks={latestPlan.generatedPlan as unknown as PlanWeek[]} planId={latestPlan.id} />
        </div>
      )}
    </div>
  );
}
