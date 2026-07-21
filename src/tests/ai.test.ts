import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { safeComplete } from "@/lib/ai";

describe("safeComplete (offline fallback)", () => {
  const original = process.env.ANTHROPIC_API_KEY;

  beforeEach(() => {
    delete process.env.ANTHROPIC_API_KEY;
  });
  afterEach(() => {
    process.env.ANTHROPIC_API_KEY = original;
  });

  it("responds without an API key configured", async () => {
    const { text, source } = await safeComplete([{ role: "user", content: "Hello there" }]);
    expect(source).toBe("local");
    expect(text.length).toBeGreaterThan(0);
  });

  it("greets politely on a simple hello", async () => {
    const { text } = await safeComplete([{ role: "user", content: "hi" }]);
    expect(text.toLowerCase()).toContain("hello");
  });

  it("handles empty user content gracefully", async () => {
    const { text } = await safeComplete([{ role: "system", content: "no user turn" }]);
    expect(text.length).toBeGreaterThan(0);
  });
});
