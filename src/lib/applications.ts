import "server-only";
import { requireHR } from "@/lib/auth";
import {
  isApplicationStatus,
  isPosition,
  type ApplicationStatus,
  type Position,
} from "@/lib/constants";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Application } from "@/lib/types";
import { applicationIdSchema } from "@/lib/validation";

export type ApplicationFilters = {
  query?: string;
  position?: string;
  status?: string;
};

const applicationColumns =
  "id, full_name, email, phone, position, experience_years, cover_note, cv_path, status, created_at";

export async function getApplications(filters: ApplicationFilters = {}) {
  await requireHR();
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("applications")
    .select(applicationColumns)
    .order("created_at", { ascending: false });

  const search = filters.query
    ?.replace(/[%,()'"]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
  if (search) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
  }

  const position: Position | undefined = isPosition(filters.position)
    ? filters.position
    : undefined;
  if (position) query = query.eq("position", position);

  const status: ApplicationStatus | undefined = isApplicationStatus(
    filters.status,
  )
    ? filters.status
    : undefined;
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Application[];
}

export async function getApplicationById(id: string): Promise<Application | null> {
  await requireHR();
  const parsedId = applicationIdSchema.safeParse(id);
  if (!parsedId.success) return null;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("applications")
    .select(applicationColumns)
    .eq("id", parsedId.data)
    .maybeSingle();

  if (error) throw error;
  return (data as Application | null) ?? null;
}
