import { NextRequest, NextResponse } from "next/server";
import { correctHandwrittenSolution } from "@/lib/ai/correct";

export async function POST(req: NextRequest) {
  try {
    const { exerciseQuestion, expectedSolution, imageBase64, imageMimeType } =
      await req.json();
    if (!exerciseQuestion || !expectedSolution || !imageBase64) {
      return NextResponse.json(
        { error: "exerciseQuestion, expectedSolution, imageBase64 required" },
        { status: 400 }
      );
    }
    const result = await correctHandwrittenSolution(
      exerciseQuestion,
      expectedSolution,
      imageBase64,
      imageMimeType || "image/png"
    );
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
