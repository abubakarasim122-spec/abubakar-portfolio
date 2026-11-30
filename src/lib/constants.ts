export const POSITIONS = [
  "Frontend Engineer",
  "Backend Engineer",
  "Full-stack Engineer",
  "Product Designer",
  "Product Manager",
  "QA Engineer",
  "DevOps Engineer",
  "Marketing Specialist",
  "Sales Representative",
  "HR Generalist",
] as const;

export const APPLICATION_STATUSES = [
  "New",
  "Reviewed",
  "Shortlisted",
  "Rejected",
] as const;

export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_BUCKET = "cvs";
export const CV_EXTENSIONS = ["pdf", "doc", "docx"] as const;
export const CV_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export type Position = (typeof POSITIONS)[number];
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
export type CvExtension = (typeof CV_EXTENSIONS)[number];

export function isPosition(value: unknown): value is Position {
  return typeof value === "string" && POSITIONS.includes(value as Position);
}

export function isApplicationStatus(
  value: unknown,
): value is ApplicationStatus {
  return (
    typeof value === "string" &&
    APPLICATION_STATUSES.includes(value as ApplicationStatus)
  );
}

export function getCvMimeType(extension: CvExtension): string {
  if (extension === "pdf") return "application/pdf";
  if (extension === "doc") return "application/msword";
  return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
}
