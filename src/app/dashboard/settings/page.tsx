"use client";

import { useEffect, useState } from "react";
import { PageHeader, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface Me {
  id: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
}

export default function SettingsPage() {
  const { push } = useToast();
  const [me, setMe] = useState<Me | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/v1/users/me");
      const json = await res.json();
      setMe(json.user);
      setName(json.user?.name ?? "");
    })();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/v1/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      push("Settings saved.", "success");
    } catch (err) {
      push(err instanceof Error ? err.message : "Could not save settings.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Settings" description="Manage your account details." />
      <Card className="max-w-lg">
        <form onSubmit={save} className="grid gap-4">
          <label className="grid gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">Display name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-line bg-base px-3 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">Email</span>
            <input disabled value={me?.email ?? ""} className="rounded-lg border border-line bg-black/5 px-3 py-2.5 text-sm text-inkc-soft dark:border-white/10 dark:bg-white/5 dark:text-white/50" />
          </label>
          <label className="grid gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">Role</span>
            <input disabled value={me?.role ?? ""} className="rounded-lg border border-line bg-black/5 px-3 py-2.5 text-sm text-inkc-soft dark:border-white/10 dark:bg-white/5 dark:text-white/50" />
          </label>
          <Button type="submit" loading={busy} className="w-fit">Save changes</Button>
        </form>
      </Card>
    </>
  );
}
