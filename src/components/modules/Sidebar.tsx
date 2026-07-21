"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const items = [
  { href: "/dashboard", label: "Overview", icon: "🏠" },
  { href: "/dashboard/chat", label: "Chat", icon: "💬" },
  { href: "/dashboard/pdf", label: "Read PDFs", icon: "📄" },
  { href: "/dashboard/browse", label: "Browse", icon: "🌐" },
  { href: "/dashboard/calendar", label: "Calendar", icon: "🗓️" },
  { href: "/dashboard/emails", label: "Emails", icon: "📧" },
  { href: "/dashboard/documents", label: "Documents", icon: "📝" },
  { href: "/dashboard/analytics", label: "My Activity", icon: "📊" },
  { href: "/dashboard/terminal", label: "Terminal", icon: "⌨️" },
  { href: "/dashboard/settings", label: "Settings", icon: "⚙️" },
];

export function Sidebar({ role }: { role: "USER" | "ADMIN" }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const Nav = (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3" aria-label="Dashboard">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
            pathname === item.href
              ? "bg-signal-tint text-signal-dark dark:bg-signal/15 dark:text-signal"
              : "text-inkc-soft hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
          }`}
        >
          <span aria-hidden="true">{item.icon}</span>
          {item.label}
        </Link>
      ))}
      {role === "ADMIN" && (
        <>
          <Link
            href="/admin"
            onClick={() => setOpen(false)}
            className={`mt-2 flex items-center gap-3 rounded-lg border border-signal/40 px-3 py-2.5 text-sm font-semibold text-signal-dark transition hover:bg-signal-tint dark:text-signal dark:hover:bg-signal/10 ${
              pathname === "/admin" ? "bg-signal-tint dark:bg-signal/15" : ""
            }`}
          >
            <span aria-hidden="true">🛡️</span> Admin Dashboard
          </Link>
          <Link
            href="/admin/users"
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
              pathname === "/admin/users"
                ? "bg-signal-tint text-signal-dark dark:bg-signal/15 dark:text-signal"
                : "text-inkc-soft hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
            }`}
          >
            <span aria-hidden="true">👥</span> Manage Users
          </Link>
        </>
      )}
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex h-16 items-center justify-between border-b border-line bg-panel px-4 dark:border-white/10 dark:bg-panel-dark lg:hidden">
        <span className="font-display text-lg font-bold">Jarvis<span className="text-signal-dark">OS</span></span>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="grid h-10 w-10 place-items-center rounded-lg border border-line dark:border-white/15"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <div className="border-b border-line bg-panel dark:border-white/10 dark:bg-panel-dark lg:hidden">
          {Nav}
          <div className="p-3">
            <button onClick={() => signOut({ callbackUrl: "/" })} className="w-full rounded-lg border border-line px-3 py-2.5 text-sm font-semibold dark:border-white/15">
              Sign out
            </button>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-col border-r border-line bg-panel dark:border-white/10 dark:bg-panel-dark lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-line px-5 dark:border-white/10">
          <span className="font-display text-lg font-bold">Jarvis<span className="text-signal-dark">OS</span></span>
        </div>
        {Nav}
        <div className="flex items-center justify-between gap-2 border-t border-line p-3 dark:border-white/10">
          <ThemeToggle />
          <button onClick={() => signOut({ callbackUrl: "/" })} className="flex-1 rounded-lg border border-line px-3 py-2.5 text-sm font-semibold dark:border-white/15">
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
