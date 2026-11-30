"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireHR, safeHRRedirect } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseClientConfigured } from "@/lib/supabase/config";
import {
  applicationIdSchema,
  applicationStatusSchema,
  loginSchema,
} from "@/lib/validation";

export type LoginState = { error?: string };
export type StatusActionState = { error?: string; success?: boolean };

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Enter a valid email address and password." };
  }

  if (!isSupabaseClientConfigured()) {
    return { error: "Supabase is not configured. Add your credentials to .env.local." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: "Invalid email or password. Please try again." };
  }

  const next = safeHRRedirect(formData.get("next")?.toString());
  redirect(next);
}

export async function logout() {
  if (isSupabaseClientConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  redirect("/hr/login");
}

export async function updateApplicationStatus(
  _previousState: StatusActionState,
  formData: FormData,
): Promise<StatusActionState> {
  if (!isSupabaseClientConfigured()) {
    return { error: "Supabase is not configured." };
  }

  await requireHR();

  const id = applicationIdSchema.safeParse(formData.get("id"));
  const status = applicationStatusSchema.safeParse(formData.get("status"));
  if (!id.success || !status.success) {
    return { error: "Invalid application or status." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("applications")
    .update({ status: status.data })
    .eq("id", id.data);

  if (error) return { error: "Could not update status. Please try again." };

  revalidatePath("/hr");
  revalidatePath(`/hr/applications/${id.data}`);
  return { success: true };
}
