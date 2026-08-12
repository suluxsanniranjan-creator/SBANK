import { prisma } from "@/lib/prisma";
import { createQuestionAction } from "../actions";
import { QuestionForm } from "../question-form";

export default async function NewQuestionPage() {
  const [specialties, systems, topics] = await Promise.all([
    prisma.specialty.findMany({ orderBy: { name: "asc" } }),
    prisma.system.findMany({ orderBy: { name: "asc" } }),
    prisma.topic.findMany({ orderBy: { name: "asc" }, include: { specialty: true } }),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">New question</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Add a question to your personal question bank.
      </p>
      <QuestionForm
        action={createQuestionAction}
        specialties={specialties}
        systems={systems}
        topics={topics}
      />
    </div>
  );
}
