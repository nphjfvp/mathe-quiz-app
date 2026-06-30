import { auth } from "@/lib/auth";
import { getUserDocuments, createExam, saveStudyPlan } from "@/db/store";
import { generateStudyPlan } from "@/lib/ai/generate";
import ExamBuilderClient from "./ExamBuilderClient";

export default async function ExamPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const docs = getUserDocuments(session.user.id);

  return (
    <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-12">
      <h1 className="text-3xl font-bold mb-1">Klausurplaner</h1>
      <p className="text-slate-400 mb-8">
        Stelle Skripte zu einer Klausur zusammen und generiere einen
        optimierten Lernplan.
      </p>

      <ExamBuilderClient
        documents={docs}
        createExamAction={async (title, docIds, date, topics) => {
          "use server";
          const exam = {
            id: `exam-${Date.now()}`,
            title,
            documentIds: docIds,
            date,
            topics,
          };
          createExam(exam, session.user!.id!);
          return exam;
        }}
        generatePlanAction={async (examId, topics, examDate) => {
          "use server";
          const plan = await generateStudyPlan(topics, examDate);
          saveStudyPlan(examId, plan);
          return plan;
        }}
      />
    </main>
  );
}
