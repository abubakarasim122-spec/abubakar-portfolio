import { NextResponse } from "next/server";
import { requireHR } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { applicationIdSchema, getCvExtension } from "@/lib/validation";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await requireHR();
  const { id } = await params;
  const parsedId = applicationIdSchema.safeParse(id);
  if (!parsedId.success) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const supabase = await createSupabaseServerClient();
  const { data: application, error } = await supabase
    .from("applications")
    .select("full_name, cv_path")
    .eq("id", parsedId.data)
    .maybeSingle();

  if (error || !application) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const extension = getCvExtension(application.cv_path) ?? "pdf";
  const filename = `${application.full_name.replace(/[^a-zA-Z0-9_-]/g, "_")}-CV.${extension}`;
  const admin = createSupabaseAdminClient();
  const { data, error: signedUrlError } = await admin.storage
    .from("cvs")
    .createSignedUrl(application.cv_path, 60, { download: filename });

  if (signedUrlError || !data) {
    return NextResponse.json(
      { error: "Could not create a CV download link." },
      { status: 502 },
    );
  }

  return NextResponse.redirect(data.signedUrl, {
    headers: { "Cache-Control": "no-store" },
  });
}
