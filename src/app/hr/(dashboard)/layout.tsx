import Link from "next/link";
import { Download, LayoutDashboard, LogOut } from "lucide-react";
import { Brand } from "@/components/ui/brand";
import { logout } from "@/app/hr/actions";
import { requireHR } from "@/lib/auth";

export default async function HRDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireHR();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-7">
            <Brand href="/hr" />
            <Link
              href="/hr"
              className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 sm:inline-flex"
            >
              <LayoutDashboard aria-hidden="true" className="size-4" />
              Applications
            </Link>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/hr/export"
              className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 md:inline-flex"
            >
              <Download aria-hidden="true" className="size-4" />
              Export CSV
            </Link>
            <div className="hidden border-l border-slate-200 pl-4 text-right sm:block">
              <p className="text-xs font-medium text-slate-900">HR workspace</p>
              <p className="max-w-52 truncate text-xs text-slate-500">{user.email}</p>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut aria-hidden="true" className="size-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}
