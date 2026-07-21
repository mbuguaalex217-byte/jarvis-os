import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, withErrorHandling } from "@/lib/api-helpers";

export const GET = withErrorHandling(async () => {
  await requireAdmin();
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
  return NextResponse.json({ users });
});
