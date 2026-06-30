import { NextRequest, NextResponse } from "next/server";
import { getHelpResponse } from "@/lib/ai/correct";

export async function POST(req: NextRequest) {
  try {
    const {
      exerciseQuestion,
      expectedSolution,
      imageBase64,
      userMessage,
      imageMimeType,
    } = await req.json();
    if (!exerciseQuestion || !expectedSolution || !imageBase64) {
      return NextResponse.json(
        { error: "exerciseQuestion, expectedSolution, imageBase64 required" },
        { status: 400 }
      );
    }
    const response = await getHelpResponse(
      exerciseQuestion,
      expectedSolution,
      imageBase64,
      userMessage || "Ich komme nicht weiter.",
      imageMimeType || "image/png"
    );
    return NextResponse.json({ content: response });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
