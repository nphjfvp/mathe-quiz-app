const OPENROUTER_BASE = "https://openrouter.ai/api/v1";

// Serverseitig via API-Key aus Umgebungsvariable
export function getApiKey(): string {
  if (typeof window !== "undefined") {
    throw new Error("OpenRouter API key only available server-side");
  }
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("OPENROUTER_API_KEY not set");
  return key;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string | ChatContentPart[];
}

export interface ChatContentPart {
  type: "text" | "image_url";
  text?: string;
  image_url?: { url: string };
}

export interface LLMCallOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  jsonMode?: boolean;
}

const DEFAULT_MODEL = "anthropic/claude-sonnet-4";

export async function callLLM(
  messages: ChatMessage[],
  options: LLMCallOptions = {}
): Promise<string> {
  const key = getApiKey();

  const body: Record<string, unknown> = {
    model: options.model || DEFAULT_MODEL,
    messages,
    max_tokens: options.maxTokens || 4096,
    temperature: options.temperature ?? 0.3,
  };

  if (options.jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenRouter error ${res.status}: ${err}`);
  }

  const json = await res.json();
  return json.choices[0].message.content;
}

/** Proxied call vom Client — geht an /api/openrouter */
export async function callLLMFromClient(
  messages: ChatMessage[],
  options: LLMCallOptions = {}
): Promise<string> {
  const res = await fetch("/api/openrouter", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, options }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API proxy error ${res.status}: ${err}`);
  }

  const json = await res.json();
  return json.content;
}
