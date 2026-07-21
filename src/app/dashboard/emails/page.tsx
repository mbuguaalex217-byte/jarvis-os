"use client";

import { useEffect, useState } from "react";
import { PageHeader, Card } from "@/components/ui/Card";
import { TableSkeleton } from "@/components/ui/Skeleton";
import type { EmailDTO } from "@/types";

export default function EmailsPage() {
  const [q, setQ] = useState("");
  const [emails, setEmails] = useState<EmailDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      const res = await fetch(`/api/v1/emails/search?q=${encodeURIComponent(q)}`);
      const json = await res.json();
      setEmails(json.emails ?? []);
      setLoading(false);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <PageHeader title="Search emails" description="Searches your indexed inbox by sender, subject, or content." />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search emails…"
        aria-label="Search emails"
        className="w-full rounded-lg border border-line bg-base px-4 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark"
      />
      <div className="mt-5 space-y-3">
        {loading ? (
          <TableSkeleton />
        ) : emails.length === 0 ? (
          <p className="text-sm text-inkc-soft dark:text-white/50">No emails found.</p>
        ) : (
          emails.map((e) => (
            <Card key={e.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{e.subject}</p>
                <p className="text-xs text-inkc-soft dark:text-white/50">{new Date(e.receivedAt).toLocaleDateString()}</p>
              </div>
              <p className="text-sm text-inkc-soft dark:text-white/60">{e.sender}</p>
              <p className="mt-1.5 text-sm">{e.snippet}</p>
            </Card>
          ))
        )}
      </div>
    </>
  );
}
