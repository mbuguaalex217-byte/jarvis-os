"use client";

import { useEffect, useState } from "react";
import { PageHeader, Card } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import type { AnalyticsSummaryDTO } from "@/types";

export default function AdminOverviewPage() {
  const [data, setData] = useState<AnalyticsSummaryDTO | null>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/v1/analytics");
      const json = await res.json();
      setData(json);
    })();
  }, []);

  const max = Math.max(1, ...(data?.messagesByDay.map((d) => d.count) ?? [1]));

  const stats = data
    ? [
        { label: "Total users", value: data.totalUsers },
        { label: "Conversations", value: data.totalConversations },
        { label: "Messages", value: data.totalMessages },
        { label: "Documents", value: data.totalDocuments },
      ]
    : [];

  return (
    <>
      <PageHeader title="Admin overview" description="Platform-wide usage at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {!data
          ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          : stats.map((s) => (
              <Card key={s.label}>
                <p className="text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">{s.label}</p>
                <p className="mt-2 font-display text-3xl font-bold">{s.value}</p>
              </Card>
            ))}
      </div>

      <Card className="mt-5">
        <p className="mb-4 font-display font-bold">Messages per day (platform-wide)</p>
        {!data ? (
          <CardSkeleton />
        ) : data.messagesByDay.length === 0 ? (
          <p className="text-sm text-inkc-soft dark:text-white/50">No activity recorded yet.</p>
        ) : (
          <div className="flex h-40 items-end gap-2" role="img" aria-label="Bar chart of platform messages per day">
            {data.messagesByDay.map((d) => (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                <div
                  className="w-full rounded-t-md bg-signal transition-all"
                  style={{ height: `${(d.count / max) * 100}%`, minHeight: 4 }}
                  title={`${d.date}: ${d.count}`}
                />
                <span className="text-[10px] text-inkc-soft dark:text-white/40">{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
