import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Download,
  Inbox,
  Search,
  SearchX,
  UserCheck,
  Users,
} from "lucide-react";
import { StatusForm } from "@/components/status-form";
import { StatusBadge } from "@/components/ui/status-badge";
import { getApplications } from "@/lib/applications";
import {
  APPLICATION_STATUSES,
  POSITIONS,
  isApplicationStatus,
  isPosition,
} from "@/lib/constants";

export const metadata: Metadata = {
  title: "HR applications",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{
  q?: string | string[];
  position?: string | string[];
  status?: string | string[];
}>;

function first(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export default async function HRDashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const filters = {
    query: first(params.q),
    position: first(params.position),
    status: first(params.status),
  };
  const applications = await getApplications(filters);
  const hasFilters = Boolean(filters.query || filters.position || filters.status);
  const selectedPosition = isPosition(filters.position) ? filters.position : "";
  const selectedStatus = isApplicationStatus(filters.status)
    ? filters.status
    : "";

  const exportParams = new URLSearchParams();
  if (filters.query) exportParams.set("q", filters.query);
  if (selectedPosition) exportParams.set("position", selectedPosition);
  if (selectedStatus) exportParams.set("status", selectedStatus);
  const exportHref = `/hr/export${exportParams.size ? `?${exportParams}` : ""}`;

  const stats = [
    {
      label: "Matching applications",
      value: applications.length,
      icon: Users,
      tone: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "New",
      value: applications.filter((item) => item.status === "New").length,
      icon: Inbox,
      tone: "bg-sky-50 text-sky-600",
    },
    {
      label: "Reviewed",
      value: applications.filter((item) => item.status === "Reviewed").length,
      icon: Search,
      tone: "bg-violet-50 text-violet-600",
    },
    {
      label: "Shortlisted",
      value: applications.filter((item) => item.status === "Shortlisted").length,
      icon: UserCheck,
      tone: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
            Hiring pipeline
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Applications
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Search candidates, review details, and keep every status up to date.
          </p>
        </div>
        <a
          href={exportHref}
          className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 sm:self-auto"
        >
          <Download aria-hidden="true" className="size-4" />
          Export {hasFilters ? "filtered " : ""}CSV
        </a>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
              <span className={`flex size-8 items-center justify-center rounded-lg ${tone}`}>
                <Icon aria-hidden="true" className="size-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{value}</p>
          </div>
        ))}
      </div>

      <form
        action="/hr"
        method="get"
        className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto]"
      >
        <div>
          <label htmlFor="q" className="sr-only">Search by name or email</label>
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={filters.query ?? ""}
              placeholder="Search name or email"
              className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
        </div>
        <div>
          <label htmlFor="position" className="sr-only">Filter by position</label>
          <select
            id="position"
            name="position"
            defaultValue={selectedPosition}
            className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="">All positions</option>
            {POSITIONS.map((position) => (
              <option key={position} value={position}>{position}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status" className="sr-only">Filter by status</label>
          <select
            id="status"
            name="status"
            defaultValue={selectedStatus}
            className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="">All statuses</option>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800 lg:flex-none"
          >
            Apply filters
          </button>
          {hasFilters && (
            <Link
              href="/hr"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Clear
            </Link>
          )}
        </div>
      </form>

      {applications.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <SearchX aria-hidden="true" className="size-6" />
          </span>
          <h2 className="mt-5 text-lg font-semibold text-slate-900">
            {hasFilters ? "No matching applications" : "No applications yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            {hasFilters
              ? "Try a different search term or clear the filters to see all candidates."
              : "Applications submitted through the applicant portal will appear here."}
          </p>
          {hasFilters && (
            <Link
              href="/hr"
              className="mt-5 inline-flex rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Clear filters
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="mt-6 hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  {["Candidate", "Position", "Date applied", "Status", "CV", ""].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((application) => (
                  <tr key={application.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <Link
                        href={`/hr/applications/${application.id}`}
                        className="group inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {application.full_name}
                        <ArrowUpRight aria-hidden="true" className="size-3.5 opacity-0 transition group-hover:opacity-100" />
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">{application.email}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">{application.position}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                      {formatDate(application.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={application.status} />
                      <StatusForm applicationId={application.id} status={application.status} compact />
                    </td>
                    <td className="px-5 py-4">
                      <a
                        href={`/hr/applications/${application.id}/cv`}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-indigo-600 hover:text-indigo-800"
                      >
                        <Download aria-hidden="true" className="size-4" />
                        Download
                      </a>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/hr/applications/${application.id}`}
                        className="text-sm font-medium text-slate-500 hover:text-slate-900"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-3 md:hidden">
            {applications.map((application) => (
              <article key={application.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/hr/applications/${application.id}`}
                      className="break-words text-base font-semibold text-slate-950 hover:text-indigo-600"
                    >
                      {application.full_name}
                    </Link>
                    <p className="mt-1 break-all text-xs text-slate-500">{application.email}</p>
                  </div>
                  <StatusBadge status={application.status} />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-slate-400">Position</dt>
                    <dd className="mt-1 font-medium text-slate-700">{application.position}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Applied</dt>
                    <dd className="mt-1 font-medium text-slate-700">{formatDate(application.created_at)}</dd>
                  </div>
                </dl>
                <StatusForm applicationId={application.id} status={application.status} compact />
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <a
                    href={`/hr/applications/${application.id}/cv`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600"
                  >
                    <Download aria-hidden="true" className="size-4" />
                    Download CV
                  </a>
                  <Link
                    href={`/hr/applications/${application.id}`}
                    className="text-sm font-semibold text-slate-600"
                  >
                    View details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
