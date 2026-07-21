import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader, Card } from "@/components/ui/Card";

export default async function DashboardOverview() {
  const session = await auth();
  const userId = session!.user.id;

  const [conversations, events, documents, emails] = await Promise.all([
    prisma.conversation.count({ where: { userId } }),
    prisma.calendarEvent.count({ where: { userId } }),
    prisma.document.count({ where: { userId } }),
    prisma.emailMessage.count({ where: { userId } }),
  ]);

  const stats = [
    { label: "Conversations", value: conversations, href: "/dashboard/chat" },
    { label: "Calendar events", value: events, href: "/dashboard/calendar" },
    { label: "Documents", value: documents, href: "/dashboard/documents" },
    { label: "Emails indexed", value: emails, href: "/dashboard/emails" },
  ];

  return (
    <>
      <PageHeader title={`Welcome back, ${session?.user.name?.split(" ")[0] ?? "there"}`} description="Here's what's in your workspace." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-xs font-semibold uppercase tracking-wide text-inkc-soft dark:text-white/50">{s.label}</p>
              <p className="mt-2 font-display text-3xl font-bold">{s.value}</p>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
