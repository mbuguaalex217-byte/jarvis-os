import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, withErrorHandling, ApiError } from "@/lib/api-helpers";

export const DELETE = withErrorHandling(async (_req, ctx) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  const doc = await prisma.document.findFirst({ where: { id, userId: user.id } });
  if (!doc) throw new ApiError(404, "Document not found.");
  await prisma.document.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
