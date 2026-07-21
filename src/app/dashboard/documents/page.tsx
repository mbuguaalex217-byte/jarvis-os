"use client";

import { useEffect, useState } from "react";
import { PageHeader, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import type { DocumentDTO } from "@/types";

export default function DocumentsPage() {
  const { push } = useToast();
  const [docs, setDocs] = useState<DocumentDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [brief, setBrief] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/v1/documents");
    const json = await res.json();
    setDocs(json.documents ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !brief) return;
    setBusy(true);
    try {
      const res = await fetch("/api/v1/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, brief }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setDocs((cur) => [json.document, ...cur]);
      setTitle("");
      setBrief("");
      push("Document drafted.", "success");
    } catch (err) {
      push(err instanceof Error ? err.message : "Could not generate document.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    const prev = docs;
    setDocs((cur) => cur.filter((d) => d.id !== id));
    const res = await fetch(`/api/v1/documents/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setDocs(prev);
      push("Could not delete document.", "error");
    }
  }

  return (
    <>
      <PageHeader title="Generate documents" description="Describe what you need; Jarvis drafts a Markdown document." />
      <Card>
        <form onSubmit={generate} className="grid gap-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Document title"
            required
            className="rounded-lg border border-line bg-base px-3 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark"
          />
          <textarea
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            placeholder="Briefly describe what this document should cover…"
            rows={3}
            required
            className="rounded-lg border border-line bg-base px-3 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark"
          />
          <Button type="submit" loading={busy} className="w-fit">Generate</Button>
        </form>
      </Card>

      <div className="mt-5 space-y-3">
        {loading ? (
          <TableSkeleton />
        ) : docs.length === 0 ? (
          <p className="text-sm text-inkc-soft dark:text-white/50">No documents yet.</p>
        ) : (
          docs.map((d) => (
            <Card key={d.id}>
              <div className="flex items-center justify-between gap-3">
                <button onClick={() => setOpen(open === d.id ? null : d.id)} className="text-left font-semibold hover:underline">
                  {d.title}
                </button>
                <button onClick={() => remove(d.id)} className="text-sm font-semibold text-red-600 hover:underline">Remove</button>
              </div>
              <p className="text-xs text-inkc-soft dark:text-white/50">{new Date(d.createdAt).toLocaleString()}</p>
              {open === d.id && (
                <pre className="mt-3 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg bg-black/5 p-4 text-sm dark:bg-white/5">{d.content}</pre>
              )}
            </Card>
          ))
        )}
      </div>
    </>
  );
}
