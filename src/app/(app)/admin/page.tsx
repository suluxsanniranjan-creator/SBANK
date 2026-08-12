import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";

export default async function AdminOverviewPage() {
  const [
    totalUsers,
    published,
    draft,
    archived,
    totalNotes,
    totalSpecialties,
    totalTopics,
    totalGuidelines,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.question.count({ where: { status: "PUBLISHED" } }),
    prisma.question.count({ where: { status: "DRAFT" } }),
    prisma.question.count({ where: { status: "ARCHIVED" } }),
    prisma.note.count(),
    prisma.specialty.count(),
    prisma.topic.count(),
    prisma.guideline.count(),
  ]);

  const stats = [
    { label: "Users", value: totalUsers },
    { label: "Published questions", value: published },
    { label: "Draft questions", value: draft },
    { label: "Archived questions", value: archived },
    { label: "Notes", value: totalNotes },
    { label: "Specialties", value: totalSpecialties },
    { label: "Topics", value: totalTopics },
    { label: "Guidelines", value: totalGuidelines },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <p className="text-xl font-semibold">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </Card>
        ))}
      </div>

      {draft > 0 && (
        <Card>
          <p className="text-sm">
            You have <strong>{draft}</strong> draft question{draft === 1 ? "" : "s"}{" "}
            awaiting review.{" "}
            <Link href="/admin/questions?status=DRAFT" className="text-primary hover:underline">
              Review now
            </Link>
          </p>
        </Card>
      )}
    </div>
  );
}
