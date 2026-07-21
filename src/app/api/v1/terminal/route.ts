import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, withErrorHandling, ApiError } from "@/lib/api-helpers";
import { runGuardedCommand } from "@/lib/terminal";

const schema = z.object({ command: z.string().min(1).max(300) });

export const POST = withErrorHandling(async (req) => {
  const user = await requireAdmin();
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "A command string is required.");

  const result = await runGuardedCommand(parsed.data.command);

  await prisma.commandLog.create({
    data: {
      userId: user.id,
      command: parsed.data.command,
      output: result.allowed ? result.output : `[blocked] ${result.reason}`,
      exitCode: result.exitCode,
    },
  });

  if (!result.allowed) throw new ApiError(403, result.reason ?? "Command not permitted.");
  return NextResponse.json({ output: result.output, exitCode: result.exitCode });
});

export const GET = withErrorHandling(async () => {
  const user = await requireAdmin();
  const logs = await prisma.commandLog.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ logs });
});
