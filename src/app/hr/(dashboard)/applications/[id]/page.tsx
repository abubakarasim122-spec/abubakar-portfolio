import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Download,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { StatusForm } from "@/components/status-form";
import { StatusBadge } from "@/components/ui/status-badge";
import { getApplicationById } from "@/lib/applications";

export const metadata: Metadata = {
  title: "Application details",
  robots: { index: false, follow: false },
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const application = await getApplicationById(id);
  if (!application) notFound();

  const details = [
    { label: "Email address", value: application.email, icon: Mail },
    { label: "Phone number", value: application.phone, icon: Phone },
    { label: "Position", value: application.position, icon: BriefcaseBusiness },
    {
      label: "Experience",
      value: `${application.experience_years} ${
        application.experience_years === 1 ? "year" : "years"
      }`,
      icon: UserRound,
    },
    {
      label: "Applied",
      value: `${formatDate(application.created_at)} UTC`,
      icon: CalendarDays,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        href="/hr"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to applications
      </Link>

      <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50/80 to-white p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                  {application.full_name}
                </h1>
                <StatusBadge status={application.status} />
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Applied for <span className="font-medium text-slate-900">{application.position}</span>
              </p>
              <p className="mt-1 text-xs text-slate-400">Application ID: {application.id}</p>
            </div>
            <a
              href={`/hr/applications/${application.id}/cv`}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <Download aria-hidden="true" className="size-4" />
              Download CV
            </a>
          </div>
        </div>

        <div className="grid gap-px bg-slate-100 sm:grid-cols-2 lg:grid-cols-3">
          {details.map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-white p-5 sm:p-6">
              <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                <Icon aria-hidden="true" className="size-3.5" />
                {label}
              </p>
              <p className="mt-2 break-words text-sm font-medium text-slate-900">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.4fr_0.6fr]">
          <section>
            <h2 className="text-sm font-semibold text-slate-900">Cover note</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {application.cover_note}
            </p>
          </section>
          <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-sm font-semibold text-slate-900">Update status</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Changes are visible immediately in the dashboard.
            </p>
            <StatusForm applicationId={application.id} status={application.status} />
          </aside>
        </div>
      </div>
    </div>
  );
}
