import { NextRequest, NextResponse } from "next/server";
import { generateExercises } from "@/lib/ai/generate";

export async function POST(req: NextRequest) {
  try {
    const { topic, difficulty, count, existingExercises } = await req.json();
    if (!topic) {
      return NextResponse.json({ error: "topic required" }, { status: 400 });
    }
    const exercises = await generateExercises(
      topic,
      difficulty || "medium",
      count || 3,
      existingExercises || []
    );
    return NextResponse.json({ exercises });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
