import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, withErrorHandling } from "@/lib/api-helpers";

export const GET = withErrorHandling(async () => {
  await requireAdmin();

  const [totalUsers, totalConversations, totalMessages, totalDocuments, messages] = await Promise.all([
    prisma.user.count(),
    prisma.conversation.count(),
    prisma.message.count(),
    prisma.document.count(),
    prisma.message.findMany({ select: { createdAt: true }, orderBy: { createdAt: "desc" }, take: 500 }),
  ]);

  const byDay = new Map<string, number>();
  for (const m of messages) {
    const key = m.createdAt.toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) ?? 0) + 1);
  }
  const messagesByDay = [...byDay.entries()]
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  return NextResponse.json({
    totalUsers,
    totalConversations,
    totalMessages,
    totalDocuments,
    messagesByDay,
  });
});
