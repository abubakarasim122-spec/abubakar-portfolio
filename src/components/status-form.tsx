"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import {
  updateApplicationStatus,
  type StatusActionState,
} from "@/app/hr/actions";
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
} from "@/lib/constants";

export function StatusForm({
  applicationId,
  status,
  compact = false,
}: {
  applicationId: string;
  status: ApplicationStatus;
  compact?: boolean;
}) {
  const [state, action, pending] = useActionState<
    StatusActionState,
    FormData
  >(updateApplicationStatus, {});

  return (
    <form action={action} className={compact ? "mt-2" : "mt-4"}>
      <input type="hidden" name="id" value={applicationId} />
      <div className="flex items-center gap-2">
        <select
          name="status"
          defaultValue={status}
          aria-label={`Update status for application ${applicationId}`}
          disabled={pending}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50"
        >
          {APPLICATION_STATUSES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending && <Loader2 aria-hidden="true" className="size-3 animate-spin" />}
          {pending ? "Saving" : "Save"}
        </button>
      </div>
      {state.error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
          <AlertCircle aria-hidden="true" className="size-3" />
          {state.error}
        </p>
      )}
      {state.success && !pending && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-emerald-600">
          <CheckCircle2 aria-hidden="true" className="size-3" />
          Updated
        </p>
      )}
    </form>
  );
}
