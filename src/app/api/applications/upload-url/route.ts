import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCvMimeType } from "@/lib/constants";
import { consumeRateLimit } from "@/lib/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { getCvExtension } from "@/lib/validation";

const uploadRequestSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  size: z.number().int().positive().max(5 * 1024 * 1024),
  type: z.string().max(150).optional().default(""),
});

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured. Add your credentials to .env.local." },
      { status: 503 },
    );
  }

  const payload = await request.json().catch(() => null);
  const parsed = uploadRequestSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Choose a PDF, DOC, or DOCX file up to 5 MB." },
      { status: 400 },
    );
  }

  const extension = getCvExtension(parsed.data.filename);
  if (!extension) {
    return NextResponse.json(
      { error: "Only PDF, DOC, and DOCX files are allowed." },
      { status: 400 },
    );
  }

  const contentType = getCvMimeType(extension);
  if (
    parsed.data.type &&
    parsed.data.type !== contentType &&
    parsed.data.type !== "application/octet-stream"
  ) {
    return NextResponse.json(
      { error: "The selected file type is not supported." },
      { status: 400 },
    );
  }

  try {
    const supabase = createSupabaseAdminClient();
    if (!(await consumeRateLimit(supabase, request, "upload", 10))) {
      return NextResponse.json(
        { error: "Too many upload attempts. Please try again in an hour." },
        { status: 429 },
      );
    }

    const path = `cvs/${randomUUID()}.${extension}`;
    const { data, error } = await supabase.storage
      .from("cvs")
      .createSignedUploadUrl(path);

    if (error || !data) {
      return NextResponse.json(
        { error: "Could not prepare the CV upload. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        path: data.path,
        signedUrl: data.signedUrl,
        contentType,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Upload service is temporarily unavailable." },
      { status: 500 },
    );
  }
}
