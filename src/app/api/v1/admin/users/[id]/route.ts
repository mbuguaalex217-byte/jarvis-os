import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, withErrorHandling, ApiError } from "@/lib/api-helpers";

const schema = z.object({ role: z.enum(["USER", "ADMIN"]) });

export const PATCH = withErrorHandling(async (req, ctx) => {
  const admin = await requireAdmin();
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "A valid role is required.");
  if (id === admin.id) throw new ApiError(400, "You cannot change your own role.");

  const user = await prisma.user.update({
    where: { id },
    data: { role: parsed.data.role },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
  return NextResponse.json({ user });
});

export const DELETE = withErrorHandling(async (_req, ctx) => {
  const admin = await requireAdmin();
  const { id } = await ctx.params;
  if (id === admin.id) throw new ApiError(400, "You cannot delete your own account.");
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
