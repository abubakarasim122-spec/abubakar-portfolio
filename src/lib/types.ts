import type { ApplicationStatus } from "@/lib/constants";

export type Application = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  position: string;
  experience_years: number;
  cover_note: string;
  cv_path: string;
  status: ApplicationStatus;
  created_at: string;
};

export type ApplicationSummary = Pick<
  Application,
  "id" | "full_name" | "email" | "position" | "status" | "created_at" | "cv_path"
>;
