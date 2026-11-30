import type { Metadata } from "next";
import { CheckCircle2, Clock3, ShieldCheck, Users } from "lucide-react";
import { ApplicationForm } from "@/components/application-form";

export const metadata: Metadata = {
  title: "Apply",
  description: "Submit your application to Northstar.",
};

export default function ApplyPage() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14 lg:py-16">
      <aside className="lg:sticky lg:top-8 lg:self-start">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          <Users aria-hidden="true" className="size-3.5" />
          We’re hiring
        </span>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Let’s find your next opportunity.
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">
          Share a few details about your experience and attach your CV. Every
          application is reviewed by our hiring team.
        </p>

        <ol className="mt-8 space-y-5">
          {[
            ["01", "Your details", "Tell us who you are and the role you want."],
            ["02", "Your experience", "Add a short note and upload your CV."],
            ["03", "You’re all set", "We’ll be in touch if there’s a match."],
          ].map(([number, title, description]) => (
            <li key={number} className="flex gap-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-semibold text-indigo-600">
                {number}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">{title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-9 space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <ShieldCheck aria-hidden="true" className="size-4 text-emerald-600" />
            Private and secure
          </p>
          <p className="text-xs leading-5 text-slate-500">
            CVs are stored in a private bucket. Only authorized HR users can
            access application data.
          </p>
          <p className="flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <Clock3 aria-hidden="true" className="size-4 text-slate-400" />
            Typical review time: 5–7 business days
          </p>
          <p className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle2 aria-hidden="true" className="size-4 text-slate-400" />
            No account required
          </p>
        </div>
      </aside>

      <ApplicationForm />
    </div>
  );
}
