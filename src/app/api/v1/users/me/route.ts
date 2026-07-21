import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser, withErrorHandling, ApiError } from "@/lib/api-helpers";

const schema = z.object({ name: z.string().min(1).max(80) });

export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  const full = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
  return NextResponse.json({ user: full });
});

export const PATCH = withErrorHandling(async (req) => {
  const user = await requireUser();
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "A valid name is required.");

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name },
    select: { id: true, email: true, name: true, role: true },
  });
  return NextResponse.json({ user: updated });
});
