import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser, withErrorHandling, ApiError } from "@/lib/api-helpers";

const schema = z.object({
  title: z.string().min(1).max(120),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().optional(),
  location: z.string().max(200).optional(),
  notes: z.string().max(2000).optional(),
});

export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  const events = await prisma.calendarEvent.findMany({
    where: { userId: user.id },
    orderBy: { startsAt: "asc" },
  });
  return NextResponse.json({ events });
});

export const POST = withErrorHandling(async (req) => {
  const user = await requireUser();
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, parsed.error.issues[0]?.message ?? "Invalid input.");

  const event = await prisma.calendarEvent.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      startsAt: new Date(parsed.data.startsAt),
      endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : null,
      location: parsed.data.location,
      notes: parsed.data.notes,
    },
  });
  return NextResponse.json({ event }, { status: 201 });
});
