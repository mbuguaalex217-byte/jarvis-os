import { NextResponse } from "next/server";
import { requireUser, withErrorHandling, ApiError } from "@/lib/api-helpers";

export const runtime = "nodejs";

export const POST = withErrorHandling(async (req) => {
  await requireUser();
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || !(file instanceof File)) throw new ApiError(400, "Attach a PDF file under the 'file' field.");
  if (file.type !== "application/pdf") throw new ApiError(415, "Only PDF files are accepted.");
  if (file.size > 15 * 1024 * 1024) throw new ApiError(413, "PDF is larger than the 15MB limit.");

  const buffer = Buffer.from(await file.arrayBuffer());
  const { default: pdfParse } = await import("pdf-parse");
  const parsed = await pdfParse(buffer);

  return NextResponse.json({
    fileName: file.name,
    pages: parsed.numpages,
    text: parsed.text.slice(0, 20000),
  });
});
