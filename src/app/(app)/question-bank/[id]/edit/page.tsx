import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { QuestionForm } from "../../question-form";
import { updateQuestionAction } from "../../actions";

export default async function EditQuestionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const [question, specialties, systems, topics] = await Promise.all([
    prisma.question.findUnique({
      where: { id },
      include: { options: { orderBy: { sortOrder: "asc" } }, tags: { include: { tag: true } } },
    }),
    prisma.specialty.findMany({ orderBy: { name: "asc" } }),
    prisma.system.findMany({ orderBy: { name: "asc" } }),
    prisma.topic.findMany({ orderBy: { name: "asc" }, include: { specialty: true } }),
  ]);

  if (!question) notFound();
  if (question.createdById !== session!.user.id && session!.user.role !== "ADMIN") {
    redirect(`/question-bank/${id}`);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">Edit question</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Update this question in your bank.
      </p>
      <QuestionForm
        action={updateQuestionAction.bind(null, id)}
        specialties={specialties}
        systems={systems}
        topics={topics}
        initial={{
          stem: question.stem,
          vignette: question.vignette,
          leadIn: question.leadIn,
          explanation: question.explanation,
          learningPoints: question.learningPoints,
          references: question.references,
          difficulty: question.difficulty,
          status: question.status,
          niceReference: question.niceReference,
          specialtyId: question.specialtyId,
          systemId: question.systemId,
          topicId: question.topicId,
          options: question.options,
          tags: question.tags.map((t) => t.tag.name),
        }}
      />
    </div>
  );
}
