import { NextRequest, NextResponse } from "next/server";
import { analyzeDocument } from "@/lib/ai/analyze";

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "text field required" },
        { status: 400 }
      );
    }
    const result = await analyzeDocument(text);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
