function hasRealUrl(value: string | undefined): boolean {
  if (!value) return false;

  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      !url.hostname.startsWith("your-project-ref.")
    );
  } catch {
    return false;
  }
}

function hasRealKey(value: string | undefined): boolean {
  return Boolean(value?.trim() && !value.startsWith("your-"));
}

export function isSupabaseClientConfigured(): boolean {
  return (
    hasRealUrl(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    hasRealKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return (
    isSupabaseClientConfigured() &&
    hasRealKey(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}
