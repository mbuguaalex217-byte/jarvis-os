"use client";

import { useEffect, useState } from "react";
import { PageHeader, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import type { CalendarEventDTO } from "@/types";

export default function CalendarPage() {
  const { push } = useToast();
  const [events, setEvents] = useState<CalendarEventDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/v1/calendar");
    const json = await res.json();
    setEvents(json.events ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function addEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !startsAt) return;
    setBusy(true);
    try {
      const res = await fetch("/api/v1/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, startsAt: new Date(startsAt).toISOString() }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setEvents((cur) => [...cur, json.event].sort((a, b) => a.startsAt.localeCompare(b.startsAt)));
      setTitle("");
      setStartsAt("");
      push("Event added.", "success");
    } catch (err) {
      push(err instanceof Error ? err.message : "Could not add event.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    const prev = events;
    setEvents((cur) => cur.filter((e) => e.id !== id));
    const res = await fetch(`/api/v1/calendar/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setEvents(prev);
      push("Could not delete event.", "error");
    }
  }

  return (
    <>
      <PageHeader title="Calendar" description="Manage upcoming events." />
      <Card>
        <form onSubmit={addEvent} className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event title"
            required
            className="rounded-lg border border-line bg-base px-3 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark"
          />
          <input
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            required
            className="rounded-lg border border-line bg-base px-3 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark"
          />
          <Button type="submit" loading={busy}>Add event</Button>
        </form>
      </Card>

      <div className="mt-5 space-y-3">
        {loading ? (
          <TableSkeleton />
        ) : events.length === 0 ? (
          <p className="text-sm text-inkc-soft dark:text-white/50">No events yet.</p>
        ) : (
          events.map((e) => (
            <Card key={e.id} className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{e.title}</p>
                <p className="text-sm text-inkc-soft dark:text-white/50">{new Date(e.startsAt).toLocaleString()}</p>
              </div>
              <button onClick={() => remove(e.id)} className="text-sm font-semibold text-red-600 hover:underline">Remove</button>
            </Card>
          ))
        )}
      </div>
    </>
  );
}
