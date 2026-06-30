"use client";

import ExamBuilder from "@/components/exam/ExamBuilder";
import type { Document, Exam, StudyPlanDay } from "@/types";

interface Props {
  documents: Document[];
  createExamAction: (
    title: string,
    docIds: string[],
    date: string,
    topics: string[]
  ) => Promise<Exam>;
  generatePlanAction: (
    examId: string,
    topics: string[],
    examDate: string
  ) => Promise<StudyPlanDay[]>;
}

export default function ExamBuilderClient({
  documents,
  createExamAction,
  generatePlanAction,
}: Props) {
  return (
    <ExamBuilder
      documents={documents}
      onCreateExam={createExamAction}
      onGeneratePlan={generatePlanAction}
    />
  );
}
