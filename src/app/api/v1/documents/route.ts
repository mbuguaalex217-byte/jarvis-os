import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser, withErrorHandling, ApiError } from "@/lib/api-helpers";
import { safeComplete } from "@/lib/ai";

const schema = z.object({
  title: z.string().min(1).max(150),
  brief: z.string().min(1).max(2000),
});

export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  const documents = await prisma.document.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ documents });
});

export const POST = withErrorHandling(async (req) => {
  const user = await requireUser();
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, parsed.error.issues[0]?.message ?? "Invalid input.");
  const { title, brief } = parsed.data;

  const { text } = await safeComplete([
    { role: "system", content: "You draft clear, well-structured Markdown documents from a brief. Output only Markdown." },
    { role: "user", content: `Title: ${title}\nBrief: ${brief}` },
  ]);

  const document = await prisma.document.create({
    data: { userId: user.id, title, content: text, kind: "markdown" },
  });
  return NextResponse.json({ document }, { status: 201 });
});
