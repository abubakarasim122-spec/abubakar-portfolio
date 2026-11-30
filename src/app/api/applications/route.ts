import { NextResponse } from "next/server";
import { z } from "zod";
import { CV_BUCKET, CV_MAX_BYTES, CV_MIME_TYPES } from "@/lib/constants";
import { consumeRateLimit } from "@/lib/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  applicationSchema,
  getCvExtension,
  validateCvContents,
} from "@/lib/validation";

const submissionSchema = applicationSchema.extend({
  cv_path: z.string().regex(
    /^cvs\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|doc|docx)$/,
    "Invalid CV upload reference.",
  ),
});

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured. Add your credentials to .env.local." },
      { status: 503 },
    );
  }

  const payload = await request.json().catch(() => null);
  const parsed = submissionSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted fields and try again.",
        fields: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { cv_path: cvPath, ...application } = parsed.data;
  const extension = getCvExtension(cvPath);
  if (!extension) {
    return NextResponse.json({ error: "Invalid CV file." }, { status: 400 });
  }

  try {
    const admin = createSupabaseAdminClient();
    if (!(await consumeRateLimit(admin, request, "submit", 5))) {
      return NextResponse.json(
        { error: "Too many applications from this network. Please try again in an hour." },
        { status: 429 },
      );
    }

    const { data: blob, error: downloadError } = await admin.storage
      .from(CV_BUCKET)
      .download(cvPath);

    if (downloadError || !blob) {
      return NextResponse.json(
        { error: "We could not verify the uploaded CV. Please upload it again." },
        { status: 400 },
      );
    }

    if (blob.size === 0 || blob.size > CV_MAX_BYTES) {
      await admin.storage.from(CV_BUCKET).remove([cvPath]);
      return NextResponse.json(
        { error: "CV must be 5 MB or smaller." },
        { status: 400 },
      );
    }

    if (
      blob.type &&
      !CV_MIME_TYPES.includes(blob.type as (typeof CV_MIME_TYPES)[number])
    ) {
      await admin.storage.from(CV_BUCKET).remove([cvPath]);
      return NextResponse.json(
        { error: "The uploaded CV type is not supported." },
        { status: 400 },
      );
    }

    const bytes = new Uint8Array(await blob.arrayBuffer());
    if (!validateCvContents(bytes, extension)) {
      await admin.storage.from(CV_BUCKET).remove([cvPath]);
      return NextResponse.json(
        { error: "The uploaded file is not a valid PDF, DOC, or DOCX document." },
        { status: 400 },
      );
    }

    const supabase = await createSupabaseServerClient();
    const { error: insertError } = await supabase.from("applications").insert({
      ...application,
      cv_path: cvPath,
    });

    if (insertError) {
      await admin.storage.from(CV_BUCKET).remove([cvPath]);
      return NextResponse.json(
        { error: "Your application could not be saved. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { message: "Application submitted successfully." },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "The application service is temporarily unavailable." },
      { status: 500 },
    );
  }
}
