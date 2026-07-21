"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { push } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setBusy(false);
    if (res?.error) {
      setError("Incorrect email or password.");
      return;
    }
    push("Welcome back!", "success");
    router.push(params.get("callbackUrl") || "/dashboard");
  }

  return (
    <div className="container-site max-w-md py-20">
      <h1 className="font-display text-3xl font-bold tracking-tight">Sign in</h1>
      <p className="mt-2 text-sm text-inkc-soft dark:text-white/60">
        Demo account: <code className="rounded bg-black/5 px-1.5 py-0.5 dark:bg-white/10">demo@jarvis.local</code> / <code className="rounded bg-black/5 px-1.5 py-0.5 dark:bg-white/10">demo1234</code>
      </p>
      <form onSubmit={submit} className="mt-8 grid gap-4 rounded-2xl border border-line bg-panel p-6 dark:border-white/10 dark:bg-panel-dark">
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-lg border border-line bg-base px-3 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark" />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">Password</span>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-lg border border-line bg-base px-3 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark" />
        </label>
        {error && <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>}
        <Button type="submit" loading={busy}>Sign in</Button>
      </form>
      <p className="mt-5 text-center text-sm text-inkc-soft dark:text-white/60">
        No account? <Link href="/register" className="font-semibold text-signal-dark hover:underline dark:text-signal">Create one</Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
