import type { ApplicationStatus } from "@/lib/constants";

const styles: Record<ApplicationStatus, string> = {
  New: "bg-sky-50 text-sky-700 ring-sky-600/20",
  Reviewed: "bg-violet-50 text-violet-700 ring-violet-600/20",
  Shortlisted: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles[status]}`}
    >
      {status}
    </span>
  );
}
