import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Network } from "lucide-react";

export default async function TopicsPage() {
  const specialties = await prisma.specialty.findMany({
    orderBy: { name: "asc" },
    include: {
      topics: {
        orderBy: { name: "asc" },
        include: {
          _count: { select: { questions: true, notes: true } },
          system: true,
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-semibold tracking-tight">Topics</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Specialty → System → Topic — everything connected to a topic in one
        place.
      </p>

      <div className="space-y-8">
        {specialties
          .filter((s) => s.topics.length > 0)
          .map((specialty) => (
            <div key={specialty.id}>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Network size={15} className="text-primary" />
                {specialty.name}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {specialty.topics.map((topic) => (
                  <Link
                    key={topic.id}
                    href={`/topics/${topic.slug}`}
                    className="focus-ring rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/40"
                  >
                    <p className="font-medium">{topic.name}</p>
                    {topic.system && (
                      <Badge tone="neutral" className="mt-1.5">
                        {topic.system.name}
                      </Badge>
                    )}
                    <p className="mt-2 text-xs text-muted-foreground">
                      {topic._count.questions} question{topic._count.questions === 1 ? "" : "s"} ·{" "}
                      {topic._count.notes} note{topic._count.notes === 1 ? "" : "s"}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
