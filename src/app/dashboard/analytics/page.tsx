"use client";

import { useEffect, useState } from "react";
import { PageHeader, Card } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";

interface DayCount {
  date: string;
  count: number;
}

export default function MyActivityPage() {
  const [days, setDays] = useState<DayCount[] | null>(null);
  const [totalMessages, setTotalMessages] = useState(0);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/v1/chat");
      const json = await res.json();
      const byDay = new Map<string, number>();
      let total = 0;
      for (const c of json.conversations ?? []) {
        for (const m of c.messages) {
          total++;
          const key = new Date(m.createdAt).toISOString().slice(0, 10);
          byDay.set(key, (byDay.get(key) ?? 0) + 1);
        }
      }
      const sorted = [...byDay.entries()]
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-14);
      setDays(sorted);
      setTotalMessages(total);
    })();
  }, []);

  const max = Math.max(1, ...(days?.map((d) => d.count) ?? [1]));

  return (
    <>
      <PageHeader title="My activity" description="Your chat activity over the last 14 days." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">Total messages</p>
          <p className="mt-2 font-display text-3xl font-bold">{totalMessages}</p>
        </Card>
      </div>

      <Card className="mt-5">
        <p className="mb-4 font-display font-bold">Messages per day</p>
        {!days ? (
          <CardSkeleton />
        ) : days.length === 0 ? (
          <p className="text-sm text-inkc-soft dark:text-white/50">No activity yet — start a chat to see your trend here.</p>
        ) : (
          <div className="flex h-40 items-end gap-2" role="img" aria-label="Bar chart of messages per day">
            {days.map((d) => (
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
