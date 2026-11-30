import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MailCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Application received",
};

export default function SuccessPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 items-center px-5 py-16 sm:px-8">
      <div className="w-full rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-xl shadow-slate-200/50 sm:p-12">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
          <CheckCircle2 aria-hidden="true" className="size-8" />
        </span>
        <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">
          Application submitted
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Thank you for applying.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">
          Your application and CV have been received by our hiring team. If
          your experience matches the role, we’ll contact you using the email
          address you provided.
        </p>
        <div className="mx-auto mt-7 flex max-w-sm items-start gap-3 rounded-2xl bg-slate-50 p-4 text-left">
          <MailCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-indigo-600" />
          <p className="text-xs leading-5 text-slate-600">
            Keep an eye on your inbox, including your spam folder. Please note
            that this confirmation page does not send an automated email.
          </p>
        </div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/apply"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Submit another application
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Back to careers
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
