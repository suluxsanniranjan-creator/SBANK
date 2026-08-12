import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge, difficultyTone } from "@/components/ui/badge";
import { adminDeleteQuestion } from "../actions";
import { StatusSelect } from "./status-select";

export default async function AdminQuestionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const questions = await prisma.question.findMany({
    where: params.status ? { status: params.status as "DRAFT" | "PUBLISHED" | "ARCHIVED" } : {},
    include: { specialty: true, createdBy: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <div className="mb-4 flex gap-2 text-xs">
        {["", "DRAFT", "PUBLISHED", "ARCHIVED"].map((s) => (
          <Link
            key={s}
            href={s ? `/admin/questions?status=${s}` : "/admin/questions"}
            className={`rounded-full px-3 py-1 font-medium ${
              (params.status ?? "") === s
                ? "bg-primary text-primary-foreground"
                : "border border-border text-muted-foreground hover:bg-surface-muted"
            }`}
          >
            {s || "All"}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-muted text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2">Question</th>
              <th className="px-4 py-2">Specialty</th>
              <th className="px-4 py-2">Difficulty</th>
              <th className="px-4 py-2">Created by</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {questions.map((q) => (
              <tr key={q.id} className="border-t border-border">
                <td className="max-w-xs truncate px-4 py-2">
                  <Link href={`/question-bank/${q.id}`} className="hover:underline">
                    {q.leadIn}
                  </Link>
                </td>
                <td className="px-4 py-2">{q.specialty.name}</td>
                <td className="px-4 py-2">
                  <Badge tone={difficultyTone(q.difficulty)}>{q.difficulty}</Badge>
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">
                  {q.createdBy?.name ?? "System"}
                </td>
                <td className="px-4 py-2">
                  <StatusSelect questionId={q.id} status={q.status} />
                </td>
                <td className="px-4 py-2">
                  <form action={adminDeleteQuestion.bind(null, q.id)}>
                    <button type="submit" className="text-xs text-danger hover:underline">
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
