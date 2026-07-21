import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, withErrorHandling, ApiError } from "@/lib/api-helpers";

export const DELETE = withErrorHandling(async (_req, ctx) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  const event = await prisma.calendarEvent.findFirst({ where: { id, userId: user.id } });
  if (!event) throw new ApiError(404, "Event not found.");
  await prisma.calendarEvent.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
