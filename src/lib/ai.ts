/**
 * AI-ready architecture: a single narrow interface (`AiProvider`) that every
 * module (chat, document generation, summarization) talks to. Swapping models
 * or providers means writing one new class here — nothing else changes.
 */

export interface ChatTurn {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface AiProvider {
  complete(messages: ChatTurn[]): Promise<string>;
}

/** Works with zero configuration so the app always runs, even with no API key. */
class OfflineProvider implements AiProvider {
  async complete(messages: ChatTurn[]): Promise<string> {
    const last = [...messages].reverse().find((m) => m.role === "user");
    const text = last?.content?.trim() ?? "";
    if (!text) return "I didn't catch a question there — could you rephrase it?";
    if (/\b(hi|hello|hey)\b/i.test(text)) {
      return "Hello! I'm running in offline mode (no AI key configured), but I can still help with reminders, notes, and structure. What do you need?";
    }
    return (
      `Here's a structured take on "${text.slice(0, 120)}":\n\n` +
      `1. Restate the goal in one sentence.\n` +
      `2. List two or three concrete next steps.\n` +
      `3. Flag anything that needs a decision from you.\n\n` +
      `Connect an ANTHROPIC_API_KEY for full conversational answers.`
    );
  }
}

class AnthropicProvider implements AiProvider {
  constructor(private apiKey: string) {}

  async complete(messages: ChatTurn[]): Promise<string> {
    const system = messages.find((m) => m.role === "system")?.content;
    const rest = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({ role: m.role, content: m.content }));

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 800,
        system,
        messages: rest,
      }),
    });
    if (!res.ok) throw new Error(`Anthropic API error: ${res.status}`);
    const data = await res.json();
    return Array.isArray(data.content)
      ? data.content.map((c: { text?: string }) => c.text ?? "").join("")
      : "";
  }
}

export function getAiProvider(): AiProvider {
  const key = process.env.ANTHROPIC_API_KEY;
  return key ? new AnthropicProvider(key) : new OfflineProvider();
}

/** Used by chat and document generation so a provider outage never breaks the UI. */
export async function safeComplete(messages: ChatTurn[]): Promise<{ text: string; source: "ai" | "local" }> {
  const provider = getAiProvider();
  const isOffline = provider instanceof OfflineProvider;
  try {
    const text = await provider.complete(messages);
    return { text, source: isOffline ? "local" : "ai" };
  } catch {
    const text = await new OfflineProvider().complete(messages);
    return { text, source: "local" };
  }
}
