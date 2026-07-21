import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, withErrorHandling, ApiError } from "@/lib/api-helpers";
import { browseUrl } from "@/lib/browse";

const schema = z.object({ url: z.string().url() });

export const POST = withErrorHandling(async (req) => {
  await requireUser();
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "A valid URL is required.");

  try {
    const result = await browseUrl(parsed.data.url);
    return NextResponse.json(result);
  } catch (err) {
    throw new ApiError(422, err instanceof Error ? err.message : "Could not fetch that page.");
  }
});
