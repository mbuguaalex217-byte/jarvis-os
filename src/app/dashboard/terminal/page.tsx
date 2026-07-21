"use client";

import { useState } from "react";
import { PageHeader, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface LogLine {
  command: string;
  output: string;
  ok: boolean;
}

export default function TerminalPage() {
  const { push } = useToast();
  const [command, setCommand] = useState("");
  const [lines, setLines] = useState<LogLine[]>([]);
  const [busy, setBusy] = useState(false);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!command.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/v1/terminal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command }),
      });
      const json = await res.json();
      setLines((cur) => [...cur, { command, output: res.ok ? json.output : json.error, ok: res.ok }]);
      if (!res.ok) push(json.error, "error");
    } catch {
      push("Command failed to send.", "error");
    } finally {
      setCommand("");
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Guarded terminal"
        description="Admin-only. Allowlisted commands only (ls, pwd, date, whoami, echo, node). Disabled entirely unless ENABLE_TERMINAL=true on the server."
      />
      <Card className="bg-inkc font-mono text-sm text-emerald-300">
        <div className="max-h-80 space-y-2 overflow-y-auto">
          {lines.length === 0 && <p className="text-white/40">No commands run yet.</p>}
          {lines.map((l, i) => (
            <div key={i}>
              <p className="text-white">$ {l.command}</p>
              <pre className={`whitespace-pre-wrap ${l.ok ? "text-emerald-300" : "text-red-400"}`}>{l.output}</pre>
            </div>
          ))}
        </div>
      </Card>
      <form onSubmit={run} className="mt-4 flex gap-2">
        <input
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="e.g. ls, pwd, date"
          className="flex-1 rounded-lg border border-line bg-base px-4 py-2.5 font-mono text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark"
        />
        <Button type="submit" loading={busy}>Run</Button>
      </form>
    </>
  );
}
