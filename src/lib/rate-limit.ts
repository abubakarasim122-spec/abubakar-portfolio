import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const forwardedIp = forwardedFor?.split(",")[0]?.trim();
  return (
    forwardedIp || request.headers.get("x-real-ip")?.trim() || "unknown"
  );
}

export async function consumeRateLimit(
  supabase: SupabaseClient,
  request: Request,
  scope: "upload" | "submit",
  limit: number,
): Promise<boolean> {
  const ipHash = createHash("sha256").update(getClientIp(request)).digest("hex");
  const { data, error } = await supabase.rpc("check_application_rate_limit", {
    p_rate_key: `${scope}:${ipHash}`,
    p_max_requests: limit,
    p_window_seconds: 3600,
  });

  if (error) throw error;
  return data === true;
}
