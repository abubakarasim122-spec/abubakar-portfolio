"use client";

import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  LockKeyhole,
  UploadCloud,
  X,
} from "lucide-react";
import type { z } from "zod";
import { POSITIONS, getCvMimeType } from "@/lib/constants";
import {
  applicationSchema,
  getCvExtension,
  validateCvFile,
} from "@/lib/validation";

type ApplicationInput = z.infer<typeof applicationSchema>;
type FieldName = keyof ApplicationInput;
type Errors = Partial<Record<FieldName | "cv" | "form", string>>;
type Stage = "idle" | "preparing" | "uploading" | "submitting";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 shadow-sm transition placeholder:text-slate-400 hover:border-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 disabled:bg-slate-50";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600">
      <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      {message}
    </p>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ApplicationForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [dragging, setDragging] = useState(false);
  const [stage, setStage] = useState<Stage>("idle");
  const [coverNote, setCoverNote] = useState("");
  const submitting = stage !== "idle";

  function selectFile(nextFile: File | undefined) {
    if (!nextFile) return;
    const error = validateCvFile(nextFile);
    setFile(error ? null : nextFile);
    setErrors((current) => ({ ...current, cv: error ?? undefined, form: undefined }));
  }

  function removeFile() {
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
    setErrors((current) => ({ ...current, cv: undefined }));
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (submitting) return;
    selectFile(event.dataTransfer.files[0]);
  }

  function clearFieldError(name: string) {
    if (name in errors) {
      setErrors((current) => ({ ...current, [name]: undefined, form: undefined }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData.entries());
    const parsed = applicationSchema.safeParse(values);
    const nextErrors: Errors = {};

    if (!parsed.success) {
      for (const [field, messages] of Object.entries(
        parsed.error.flatten().fieldErrors,
      )) {
        if (messages?.[0]) {
          nextErrors[field as FieldName] = messages[0];
        }
      }
    }

    const fileError = file ? validateCvFile(file) : "Choose a CV file to upload.";
    if (fileError) nextErrors.cv = fileError;
    setErrors(nextErrors);

    if (!parsed.success || fileError || !file) {
      document.getElementById("application-form")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      return;
    }

    try {
      setStage("preparing");
      const uploadResponse = await fetch("/api/applications/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          size: file.size,
          type: file.type,
        }),
      });
      const uploadData = await uploadResponse.json().catch(() => ({}));

      if (!uploadResponse.ok) {
        throw new Error(uploadData.error || "Could not prepare the CV upload.");
      }

      const extension = getCvExtension(file.name);
      if (!extension || !uploadData.signedUrl || !uploadData.path) {
        throw new Error("Could not prepare the CV upload.");
      }

      setStage("uploading");
      const storageResponse = await fetch(uploadData.signedUrl, {
        method: "PUT",
        headers: {
          "Content-Type": uploadData.contentType || getCvMimeType(extension),
          "x-upsert": "false",
        },
        body: file,
      });

      if (!storageResponse.ok) {
        throw new Error("CV upload failed. Please check your connection and retry.");
      }

      setStage("submitting");
      const applicationResponse = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed.data,
          cv_path: uploadData.path,
        }),
      });
      const applicationData = await applicationResponse.json().catch(() => ({}));

      if (!applicationResponse.ok) {
        if (applicationData.fields) {
          const serverErrors: Errors = {};
          for (const [field, messages] of Object.entries(applicationData.fields)) {
            const message = (messages as string[])?.[0];
            if (message) serverErrors[field as FieldName] = message;
          }
          setErrors(serverErrors);
        }
        throw new Error(
          applicationData.error || "Your application could not be submitted.",
        );
      }

      router.push("/apply/success");
      router.refresh();
    } catch (error) {
      setStage("idle");
      setErrors((current) => ({
        ...current,
        form: error instanceof Error ? error.message : "Something went wrong.",
      }));
    }
  }

  const stageLabel = {
    idle: "Submit application",
    preparing: "Preparing secure upload…",
    uploading: "Uploading CV…",
    submitting: "Submitting application…",
  }[stage];

  return (
    <form
      id="application-form"
      noValidate
      onSubmit={handleSubmit}
      onChange={(event) => clearFieldError(event.target.name)}
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/50 sm:p-8"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
            Candidate application
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Tell us about yourself
          </h2>
        </div>
        <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500 sm:inline">
          Takes about 3 minutes
        </span>
      </div>

      {errors.form && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{errors.form}</span>
        </div>
      )}

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="full_name" className="text-sm font-medium text-slate-800">
            Full name <span className="text-rose-500">*</span>
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            autoComplete="name"
            placeholder="Jordan Avery"
            maxLength={120}
            disabled={submitting}
            aria-invalid={Boolean(errors.full_name)}
            className={`${inputClass} ${errors.full_name ? "border-rose-400" : ""}`}
          />
          <FieldError message={errors.full_name} />
        </div>

        <div>
          <label htmlFor="email" className="text-sm font-medium text-slate-800">
            Email address <span className="text-rose-500">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="jordan@example.com"
            maxLength={254}
            disabled={submitting}
            aria-invalid={Boolean(errors.email)}
            className={`${inputClass} ${errors.email ? "border-rose-400" : ""}`}
          />
          <FieldError message={errors.email} />
        </div>

        <div>
          <label htmlFor="phone" className="text-sm font-medium text-slate-800">
            Phone number <span className="text-rose-500">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+1 (555) 010-2040"
            maxLength={30}
            disabled={submitting}
            aria-invalid={Boolean(errors.phone)}
            className={`${inputClass} ${errors.phone ? "border-rose-400" : ""}`}
          />
          <FieldError message={errors.phone} />
        </div>

        <div>
          <label htmlFor="position" className="text-sm font-medium text-slate-800">
            Position applying for <span className="text-rose-500">*</span>
          </label>
          <select
            id="position"
            name="position"
            defaultValue=""
            disabled={submitting}
            aria-invalid={Boolean(errors.position)}
            className={`${inputClass} ${errors.position ? "border-rose-400" : ""}`}
          >
            <option value="" disabled>
              Select a position
            </option>
            {POSITIONS.map((position) => (
              <option key={position} value={position}>
                {position}
              </option>
            ))}
          </select>
          <FieldError message={errors.position} />
        </div>

        <div>
          <label
            htmlFor="experience_years"
            className="text-sm font-medium text-slate-800"
          >
            Years of experience <span className="text-rose-500">*</span>
          </label>
          <input
            id="experience_years"
            name="experience_years"
            type="number"
            inputMode="numeric"
            min={0}
            max={60}
            step={1}
            placeholder="3"
            disabled={submitting}
            aria-invalid={Boolean(errors.experience_years)}
            className={`${inputClass} ${errors.experience_years ? "border-rose-400" : ""}`}
          />
          <FieldError message={errors.experience_years} />
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="cover_note" className="text-sm font-medium text-slate-800">
              Short cover note <span className="text-rose-500">*</span>
            </label>
            <span className="text-xs text-slate-400">{coverNote.length}/2000</span>
          </div>
          <textarea
            id="cover_note"
            name="cover_note"
            rows={5}
            value={coverNote}
            onChange={(event) => setCoverNote(event.target.value)}
            maxLength={2000}
            placeholder="What excites you about this role, and what would you bring to the team?"
            disabled={submitting}
            aria-invalid={Boolean(errors.cover_note)}
            className={`${inputClass} resize-y ${errors.cover_note ? "border-rose-400" : ""}`}
          />
          <FieldError message={errors.cover_note} />
        </div>
      </div>

      <fieldset className="mt-7">
        <legend className="text-sm font-medium text-slate-800">
          CV / résumé <span className="text-rose-500">*</span>
        </legend>
        <p className="mt-1 text-xs text-slate-500">
          PDF, DOC, or DOCX only. Maximum file size is 5 MB.
        </p>
        <input
          ref={inputRef}
          id="cv"
          name="cv"
          type="file"
          accept=".pdf,.doc,.docx"
          className="sr-only"
          disabled={submitting}
          onChange={(event) => selectFile(event.target.files?.[0])}
        />

        {file ? (
          <div className="mt-3 flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
              <FileText aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{file.name}</p>
              <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                {formatBytes(file.size)}
                <span aria-hidden="true">•</span>
                {getCvExtension(file.name)?.toUpperCase()}
                <span aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <CheckCircle2 aria-hidden="true" className="size-3.5" />
                  Ready to upload
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={removeFile}
              disabled={submitting}
              aria-label="Remove selected CV"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-white hover:text-rose-600 disabled:opacity-50"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        ) : (
          <div
            onDragOver={(event) => {
              event.preventDefault();
              if (!submitting) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`mt-3 rounded-2xl border-2 border-dashed px-5 py-8 text-center transition ${
              dragging
                ? "border-indigo-500 bg-indigo-50"
                : errors.cv
                  ? "border-rose-300 bg-rose-50/40"
                  : "border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/40"
            }`}
          >
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
              <UploadCloud aria-hidden="true" className="size-6" />
            </span>
            <p className="mt-4 text-sm text-slate-600">
              Drag and drop your CV here, or{" "}
              <label
                htmlFor="cv"
                className={`font-semibold text-indigo-600 underline-offset-4 hover:underline ${
                  submitting ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                }`}
              >
                browse files
              </label>
            </p>
            <p className="mt-1.5 text-xs text-slate-400">
              Your file stays private and is only shared with our hiring team.
            </p>
          </div>
        )}
        <FieldError message={errors.cv} />
      </fieldset>

      <div className="mt-8 flex flex-col gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex max-w-xs items-start gap-2 text-xs leading-5 text-slate-500">
          <LockKeyhole aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-slate-400" />
          By submitting, you agree that Northstar may store your application for hiring purposes.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 min-w-48 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-indigo-400"
        >
          {submitting && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
          {stageLabel}
        </button>
      </div>
    </form>
  );
}
