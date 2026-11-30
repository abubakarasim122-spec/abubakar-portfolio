import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Brand } from "@/components/ui/brand";
import { POSITIONS } from "@/lib/constants";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <Brand tone="light" />
        <Link
          href="/hr"
          className="rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-white/30 hover:bg-white/5"
        >
          HR sign in
        </Link>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute -top-40 left-1/2 size-[42rem] -translate-x-1/2 rounded-full bg-indigo-600/25 blur-3xl" />
          <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-28">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-400/10 px-3 py-1 text-xs font-medium text-indigo-200">
                <Building2 aria-hidden="true" className="size-3.5" />
                Build what comes next
              </span>
              <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
                Great work starts with people like you.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
                Explore opportunities at Northstar, share your story, and take
                the next step in your career. Our hiring team reviews every
                application with care.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/apply"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-slate-950 transition hover:bg-indigo-50"
                >
                  View open roles
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href="/hr"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-white/15 px-6 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
                >
                  HR portal
                </Link>
              </div>
              <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 aria-hidden="true" className="size-4 text-emerald-400" />
                  {POSITIONS.length} open roles
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck aria-hidden="true" className="size-4 text-emerald-400" />
                  Private, secure applications
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-indigo-500/20 to-cyan-400/5 blur-2xl" />
              <div className="relative rounded-3xl border border-white/10 bg-white/[0.06] p-7 shadow-2xl shadow-black/20 backdrop-blur-sm sm:p-9">
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-200 ring-1 ring-inset ring-indigo-400/20">
                    <BriefcaseBusiness aria-hidden="true" className="size-6" />
                  </span>
                  <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                    Now hiring
                  </span>
                </div>
                <h2 className="mt-7 text-2xl font-semibold tracking-tight">
                  Find your next challenge
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">
                  Engineering, design, product, operations, and go-to-market
                  roles across our growing team.
                </p>
                <ul className="mt-7 space-y-3">
                  {POSITIONS.slice(0, 4).map((position) => (
                    <li
                      key={position}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/30 px-4 py-3 text-sm"
                    >
                      <span>{position}</span>
                      <ArrowRight aria-hidden="true" className="size-4 text-slate-500" />
                    </li>
                  ))}
                </ul>
                <Link
                  href="/apply"
                  className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
                >
                  Start your application
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
                  <Users aria-hidden="true" className="size-3.5" />
                  No account needed to apply
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
