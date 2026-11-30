import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LogOut, ShieldAlert } from "lucide-react";
import { Brand } from "@/components/ui/brand";
import { logout } from "@/app/hr/actions";
import { getAuthUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Access restricted",
  robots: { index: false, follow: false },
};

export default async function UnauthorizedPage() {
  const user = await getAuthUser();
  if (!user) redirect("/hr/login");

  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 px-5 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
        <Brand href="/" />
        <span className="mt-10 flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert aria-hidden="true" className="size-7" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-950">
          HR access required
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          You’re signed in as <span className="font-medium text-slate-900">{user.email}</span>,
          but this account does not have the HR role. No application data is
          available to this account.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <form action={logout}>
            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <LogOut aria-hidden="true" className="size-4" />
              Sign out
            </button>
          </form>
          <Link
            href="/apply"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Applicant portal
          </Link>
        </div>
      </div>
    </main>
  );
}
