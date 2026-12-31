export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export class AIServiceError extends Error {
  status: number;
  constructor(message: string, status = 503) { super(message); this.name = "AIServiceError"; this.status = status; }
}

export async function askManagedAI(messages: ChatMessage[], maxTokens = 1400): Promise<string> {
  const base = process.env.MANUS_API_URL?.replace(/\/+$/, "");
  const key = process.env.MANUS_API_KEY;
  if (!base || !key) throw new AIServiceError("The managed AI service is not available. The seeded questions and mentor explanations still work offline.", 503);
  let response: Response;
  try {
    response = await fetch(`${base}/v1/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messages, temperature: 0.35, max_tokens: Math.min(2400, Math.max(200, maxTokens)) }),
      cache: "no-store",
      signal: AbortSignal.timeout(25_000),
    });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError" ? "The AI request took too long. Please try again." : "The AI service could not be reached. Please try again later.";
    throw new AIServiceError(message, 503);
  }
  const raw = await response.text();
  let payload: { error?: { message?: string } | string; choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }> };
  try { payload = JSON.parse(raw) as typeof payload; } catch { throw new AIServiceError("The AI service returned an unreadable response.", response.ok ? 502 : response.status); }
  const reported = typeof payload.error === "string" ? payload.error : payload.error?.message;
  if (!response.ok || reported) {
    const status = response.status === 429 ? 429 : response.status >= 500 ? 503 : 502;
    throw new AIServiceError(response.status === 429 ? "The AI request limit was reached. Try again in a little while." : "The AI service could not complete this request. Please try again later.", status);
  }
  const content = payload.choices?.[0]?.message?.content;
  const text = typeof content === "string" ? content : Array.isArray(content) ? content.map(part => part.text ?? "").join("") : "";
  if (!text.trim()) throw new AIServiceError("The AI service returned no answer. Please retry the request.", 502);
  return text.trim();
}

export function parseJsonFromAI<T>(text: string, validate: (value: unknown) => T): T {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const firstArray = trimmed.indexOf("[");
  const lastArray = trimmed.lastIndexOf("]");
  const firstObject = trimmed.indexOf("{");
  const lastObject = trimmed.lastIndexOf("}");
  const candidate = firstArray >= 0 && lastArray > firstArray ? trimmed.slice(firstArray, lastArray + 1) : firstObject >= 0 && lastObject > firstObject ? trimmed.slice(firstObject, lastObject + 1) : trimmed;
  let decoded: unknown;
  try { decoded = JSON.parse(candidate); } catch { throw new AIServiceError("The AI response was not valid JSON; no generated questions were saved.", 502); }
  try { return validate(decoded); } catch { throw new AIServiceError("The AI response did not match the required question format; no generated questions were saved.", 502); }
}
