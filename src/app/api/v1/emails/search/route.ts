import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, withErrorHandling } from "@/lib/api-helpers";

/**
 * Searches the local EmailMessage store (seeded sample data by default).
 * To connect a real inbox, implement an adapter that syncs Gmail/IMAP
 * messages into EmailMessage on a schedule — see README roadmap.
 */
export const GET = withErrorHandling(async (req) => {
  const user = await requireUser();
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";

  const emails = await prisma.emailMessage.findMany({
    where: {
      userId: user.id,
      ...(q
        ? {
            OR: [
              { subject: { contains: q, mode: "insensitive" } },
              { sender: { contains: q, mode: "insensitive" } },
              { snippet: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { receivedAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ emails });
});
