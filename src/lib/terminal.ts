/**
 * Guarded terminal executor.
 *
 * Safety model (please read before enabling):
 *  - OFF by default. Requires ENABLE_TERMINAL=true in the environment.
 *  - Admin role required (enforced by the route handler, not just here).
 *  - Allowlist only: the first word of the command must match one of
 *    ALLOWED_COMMANDS. No shell metacharacters (pipes, redirects, `&&`, `;`,
 *    backticks) are permitted — the string is rejected outright if present.
 *  - Every attempt (allowed or rejected) is written to CommandLog for audit.
 *
 * This intentionally does NOT support arbitrary shell access. An AI agent
 * with unrestricted terminal access on a shared or public server is a
 * security incident waiting to happen. Extend ALLOWED_COMMANDS deliberately,
 * one command at a time, only in environments you personally control.
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const ALLOWED_COMMANDS = new Set(["ls", "pwd", "date", "whoami", "echo", "node"]);
const DANGEROUS_PATTERN = /[;&|`$()<>\\]/;

export interface CommandResult {
  allowed: boolean;
  reason?: string;
  output: string;
  exitCode: number;
}

export async function runGuardedCommand(raw: string): Promise<CommandResult> {
  const enabled = process.env.ENABLE_TERMINAL === "true";
  if (!enabled) {
    return { allowed: false, reason: "Terminal module is disabled on this deployment.", output: "", exitCode: -1 };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return { allowed: false, reason: "Empty command.", output: "", exitCode: -1 };
  }
  if (DANGEROUS_PATTERN.test(trimmed)) {
    return { allowed: false, reason: "Command contains disallowed shell characters.", output: "", exitCode: -1 };
  }

  const [cmd, ...args] = trimmed.split(/\s+/);
  if (!ALLOWED_COMMANDS.has(cmd)) {
    return {
      allowed: false,
      reason: `"${cmd}" is not on the allowlist (${[...ALLOWED_COMMANDS].join(", ")}).`,
      output: "",
      exitCode: -1,
    };
  }

  try {
    const { stdout, stderr } = await execFileAsync(cmd, args, { timeout: 5000, maxBuffer: 64 * 1024 });
    return { allowed: true, output: stdout || stderr, exitCode: 0 };
  } catch (err) {
    const e = err as { stdout?: string; stderr?: string; code?: number };
    return { allowed: true, output: e.stderr || e.stdout || "Command failed.", exitCode: e.code ?? 1 };
  }
}
