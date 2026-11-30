import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseClientConfigured } from "@/lib/supabase/config";

export const getAuthUser = cache(async (): Promise<User | null> => {
  if (!isSupabaseClientConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

export const isHRUser = cache(async (userId: string): Promise<boolean> => {
  if (!isSupabaseClientConfigured()) return false;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("hr_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
});

export async function requireHR(): Promise<User> {
  const user = await getAuthUser();
  if (!user) redirect("/hr/login");
  if (!(await isHRUser(user.id))) redirect("/hr/unauthorized");
  return user;
}

export function safeHRRedirect(value: string | undefined): string {
  if (
    !value ||
    !(value === "/hr" || value.startsWith("/hr/")) ||
    value.startsWith("/hr/login")
  ) {
    return "/hr";
  }
  return value;
}
