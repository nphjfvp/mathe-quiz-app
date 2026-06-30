import { NextRequest, NextResponse } from "next/server";
import { callLLM } from "@/lib/openrouter";

export async function POST(req: NextRequest) {
  try {
    const { messages, options } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "messages array required" },
        { status: 400 }
      );
    }

    const content = await callLLM(messages, options || {});
    return NextResponse.json({ content });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
