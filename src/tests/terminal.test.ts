import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { runGuardedCommand } from "@/lib/terminal";

describe("runGuardedCommand", () => {
  const original = process.env.ENABLE_TERMINAL;

  afterEach(() => {
    process.env.ENABLE_TERMINAL = original;
  });

  it("is disabled by default", async () => {
    delete process.env.ENABLE_TERMINAL;
    const result = await runGuardedCommand("ls");
    expect(result.allowed).toBe(false);
    expect(result.reason).toMatch(/disabled/i);
  });

  it("rejects commands not on the allowlist even when enabled", async () => {
    process.env.ENABLE_TERMINAL = "true";
    const result = await runGuardedCommand("rm -rf /");
    expect(result.allowed).toBe(false);
    expect(result.reason).toMatch(/not on the allowlist/i);
  });

  it("rejects shell metacharacters even for allowlisted commands", async () => {
    process.env.ENABLE_TERMINAL = "true";
    const result = await runGuardedCommand("echo hi && rm -rf /");
    expect(result.allowed).toBe(false);
    expect(result.reason).toMatch(/disallowed shell characters/i);
  });

  it("rejects empty input", async () => {
    process.env.ENABLE_TERMINAL = "true";
    const result = await runGuardedCommand("   ");
    expect(result.allowed).toBe(false);
  });

  it("runs an allowlisted command when enabled", async () => {
    process.env.ENABLE_TERMINAL = "true";
    const result = await runGuardedCommand("echo hello");
    expect(result.allowed).toBe(true);
    expect(result.output.trim()).toBe("hello");
    expect(result.exitCode).toBe(0);
  });
});
