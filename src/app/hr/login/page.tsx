import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck, Sparkles, Users } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { Brand } from "@/components/ui/brand";
import { getAuthUser, isHRUser, safeHRRedirect } from "@/lib/auth";
import { isSupabaseClientConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "HR sign in",
  robots: { index: false, follow: false },
};

export default async function HRLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const supabaseConfigured = isSupabaseClientConfigured();

  if (supabaseConfigured) {
    const user = await getAuthUser();
    if (user) {
      redirect((await isHRUser(user.id)) ? "/hr" : "/hr/unauthorized");
    }
  }

  const params = await searchParams;
  const next = safeHRRedirect(
    typeof params.next === "string" ? params.next : undefined,
  );

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-32 top-1/4 size-96 rounded-full bg-indigo-600/30 blur-3xl" />
        <Brand href="/" tone="light" />
        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-400/10 px-3 py-1 text-xs font-medium text-indigo-200">
            <Sparkles aria-hidden="true" className="size-3.5" />
            Hiring workspace
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight">
            Find the right people, faster.
          </h1>
          <p className="mt-4 text-base leading-8 text-slate-300">
            Review applications, manage candidate status, and access CVs from
            one secure workspace built for your hiring team.
          </p>
          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            {[
              "Centralized candidate pipeline",
              "Private CV storage",
              "Search and status filters",
              "CSV export for reporting",
            ].map((item) => (
              <p key={item} className="flex items-center gap-2 text-sm text-slate-300">
                <ShieldCheck aria-hidden="true" className="size-4 text-emerald-400" />
                {item}
              </p>
            ))}
          </div>
        </div>
        <p className="relative flex items-center gap-2 text-xs text-slate-500">
          <Users aria-hidden="true" className="size-4" />
          Authorized HR personnel only
        </p>
      </section>

      <section className="flex items-center justify-center bg-slate-50 px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Brand href="/" />
          </div>
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600 lg:mt-0"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to careers site
          </Link>
          <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
            <span className="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight text-slate-950">
              HR portal sign in
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Use your approved Northstar HR account to continue.
            </p>
            {supabaseConfigured ? (
              <LoginForm next={next} />
            ) : (
              <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                <p className="font-semibold">Supabase is not configured</p>
                <p className="mt-1">
                  Copy <code>.env.example</code> to <code>.env.local</code>,
                  add your Supabase URL and keys, then restart the development
                  server.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
