"use client";

import { useState } from "react";
import { PageHeader, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export default function PdfPage() {
  const { push } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ fileName: string; pages: number; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setResult(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/v1/pdf", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setResult(json);
      push("PDF read successfully.", "success");
    } catch (err) {
      push(err instanceof Error ? err.message : "Could not read that PDF.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Read PDFs" description="Upload a PDF (max 15MB) to extract its text." />
      <Card>
        <form onSubmit={submit} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">PDF file</span>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-signal file:px-4 file:py-2 file:text-sm file:font-semibold file:text-inkc"
            />
          </label>
          <Button type="submit" loading={busy} disabled={!file}>Extract text</Button>
        </form>
      </Card>
      {result && (
        <Card className="mt-5">
          <p className="font-display font-bold">{result.fileName} · {result.pages} page{result.pages === 1 ? "" : "s"}</p>
          <pre className="mt-3 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg bg-black/5 p-4 text-sm dark:bg-white/5">{result.text}</pre>
        </Card>
      )}
    </>
  );
}
