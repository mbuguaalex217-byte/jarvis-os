import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const modules = [
  { icon: "📄", title: "Read PDFs", text: "Drop in a document and get the full text extracted and summarized instantly." },
  { icon: "🌐", title: "Browse websites", text: "Fetch and read any page's content directly inside a conversation." },
  { icon: "🗓️", title: "Manage your calendar", text: "Create, view, and clear events without leaving the chat." },
  { icon: "📧", title: "Search emails", text: "Find messages by sender, subject, or keyword in one search box." },
  { icon: "📝", title: "Generate documents", text: "Turn a two-line brief into a structured Markdown draft." },
  { icon: "💬", title: "Chat with memory", text: "Say \"remember that…\" and Jarvis recalls it in every future chat." },
  { icon: "🎙️", title: "Use voice", text: "Speak your requests and hear replies read back, via your browser." },
  { icon: "⌨️", title: "Guarded terminal", text: "Admin-only, allowlisted commands with full audit logging." },
];

export default function LandingPage() {
  return (
    <>
      <header className="container-site flex h-16 items-center justify-between">
        <span className="font-display text-lg font-bold tracking-tight">Jarvis<span className="text-signal-dark">OS</span></span>
        <nav className="flex items-center gap-3">
          <ThemeToggle />
          <Link href="/login" className="text-sm font-semibold text-inkc-soft hover:text-signal-dark dark:text-white/70">Sign in</Link>
          <Link href="/register" className="rounded-lg bg-signal px-4 py-2 text-sm font-semibold text-inkc hover:bg-signal-dark">
            Get started
          </Link>
        </nav>
      </header>

      <section className="container-site py-20 text-center sm:py-28">
        <p className="inline-block rounded-full bg-signal-tint px-3 py-1 text-xs font-bold uppercase tracking-widest text-signal-dark dark:bg-signal/10 dark:text-signal">
          Open source · self-hostable
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          One assistant.<br /><span className="text-signal-dark dark:text-signal">Every task.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-inkc-soft dark:text-white/70">
          Jarvis OS reads your PDFs, browses the web, manages your calendar,
          searches your email, drafts your documents, and remembers what
          matters — all in one place you control.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/register" className="rounded-lg bg-signal px-7 py-3.5 text-sm font-bold text-inkc hover:bg-signal-dark">
            Create your free account
          </Link>
          <Link href="/login" className="rounded-lg border border-line px-7 py-3.5 text-sm font-bold text-inkc hover:border-signal dark:border-white/15 dark:text-white">
            Sign in
          </Link>
        </div>
      </section>

      <section className="border-y border-line bg-panel py-20 dark:border-white/10 dark:bg-panel-dark/40">
        <div className="container-site">
          <h2 className="text-center font-display text-3xl font-bold tracking-tight">Eight modules, one brain</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {modules.map((m) => (
              <article key={m.title} className="rounded-2xl border border-line bg-base p-6 dark:border-white/10 dark:bg-panel-dark">
                <span className="text-2xl" aria-hidden="true">{m.icon}</span>
                <h3 className="mt-3 font-display font-bold">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-inkc-soft dark:text-white/60">{m.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-site py-20 text-center">
        <div className="rounded-3xl bg-signal px-8 py-14 text-inkc">
          <h2 className="font-display text-3xl font-bold">Ready to meet your assistant?</h2>
          <p className="mx-auto mt-3 max-w-md text-inkc/80">
            Free to self-host. Runs fully offline with a graceful fallback, or connect an AI key for full conversational power.
          </p>
          <Link href="/register" className="mt-7 inline-block rounded-lg bg-inkc px-7 py-3.5 text-sm font-bold text-white hover:bg-inkc/90">
            Start Now
          </Link>
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-sm text-inkc-soft dark:border-white/10 dark:text-white/50">
        © {new Date().getFullYear()} Jarvis OS. MIT licensed.
      </footer>
    </>
  );
}
