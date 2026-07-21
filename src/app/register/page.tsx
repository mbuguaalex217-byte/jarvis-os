"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export default function RegisterPage() {
  const router = useRouter();
  const { push } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Registration failed.");

      await signIn("credentials", { email, password, redirect: false });
      push("Account created — welcome to Jarvis!", "success");
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-site max-w-md py-20">
      <h1 className="font-display text-3xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-2 text-sm text-inkc-soft dark:text-white/60">Free, self-hosted, yours.</p>
      <form onSubmit={submit} className="mt-8 grid gap-4 rounded-2xl border border-line bg-panel p-6 dark:border-white/10 dark:bg-panel-dark">
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">Name</span>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg border border-line bg-base px-3 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark" />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-lg border border-line bg-base px-3 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark" />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">Password</span>
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-lg border border-line bg-base px-3 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark" />
        </label>
        {error && <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>}
        <Button type="submit" loading={busy}>Create account</Button>
      </form>
      <p className="mt-5 text-center text-sm text-inkc-soft dark:text-white/60">
        Already have an account? <Link href="/login" className="font-semibold text-signal-dark hover:underline dark:text-signal">Sign in</Link>
      </p>
    </div>
  );
}
