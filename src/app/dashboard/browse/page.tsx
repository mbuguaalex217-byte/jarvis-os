"use client";

import { useState } from "react";
import { PageHeader, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export default function BrowsePage() {
  const { push } = useToast();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ title: string; text: string; url: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/v1/browse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setResult(json);
    } catch (err) {
      push(err instanceof Error ? err.message : "Could not fetch that page.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Browse websites" description="Fetch a public page and read its extracted text." />
      <Card>
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 rounded-lg border border-line bg-base px-3 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark"
          />
          <Button type="submit" loading={busy}>Fetch page</Button>
        </form>
      </Card>
      {result && (
        <Card className="mt-5">
          <p className="font-display font-bold">{result.title}</p>
          <p className="mt-1 text-xs text-inkc-soft dark:text-white/50">{result.url}</p>
          <p className="mt-3 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg bg-black/5 p-4 text-sm dark:bg-white/5">{result.text}</p>
        </Card>
      )}
    </>
  );
}
