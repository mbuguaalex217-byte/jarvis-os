import { NextResponse } from "next/server";
import { z } from "zod";
import type { Memory, Message } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser, withErrorHandling, ApiError } from "@/lib/api-helpers";
import { safeComplete } from "@/lib/ai";

const schema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1).max(4000),
});

export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  const conversations = await prisma.conversation.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  return NextResponse.json({ conversations });
});

export const POST = withErrorHandling(async (req) => {
  const user = await requireUser();
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, parsed.error.issues[0]?.message ?? "Invalid input.");
  const { conversationId, message } = parsed.data;

  const conversation = conversationId
    ? await prisma.conversation.findFirst({ where: { id: conversationId, userId: user.id } })
    : await prisma.conversation.create({ data: { userId: user.id, title: message.slice(0, 60) } });

  if (!conversation) throw new ApiError(404, "Conversation not found.");

  await prisma.message.create({ data: { conversationId: conversation.id, role: "user", content: message } });

  // Pull recent memories so answers stay consistent with things the user told the assistant before.
  const memories = await prisma.memory.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  const history = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "asc" },
    take: 20,
  });

  const systemPrompt = [
    "You are Jarvis, a helpful personal AI assistant.",
    memories.length ? `Known facts about the user: ${memories.map((m: Memory) => m.content).join("; ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const { text, source } = await safeComplete([
    { role: "system", content: systemPrompt },
    ...history.map((h: Message) => ({ role: h.role as "user" | "assistant", content: h.content })),
  ]);

  const saved = await prisma.message.create({
    data: { conversationId: conversation.id, role: "assistant", content: text },
  });

  // Very small heuristic memory extraction: "remember that ..." / "my ... is ..."
  const rememberMatch = message.match(/remember (?:that )?(.+)/i);
  if (rememberMatch) {
    await prisma.memory.create({ data: { userId: user.id, content: rememberMatch[1].trim() } });
  }

  return NextResponse.json({
    conversationId: conversation.id,
    reply: { id: saved.id, role: "assistant", content: text, createdAt: saved.createdAt },
    source,
  });
});
