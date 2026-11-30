import { z } from "zod";
import {
  CV_EXTENSIONS,
  CV_MAX_BYTES,
  CV_MIME_TYPES,
  POSITIONS,
  type CvExtension,
} from "@/lib/constants";

export const applicationSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email must be 254 characters or fewer."),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 characters.")
    .max(30, "Phone number must be 30 characters or fewer.")
    .regex(/^[+()\d\s.-]+$/, "Enter a valid phone number."),
  position: z.enum(POSITIONS, "Choose a position from the list."),
  experience_years: z.preprocess(
    (value) => (value === "" || value == null ? undefined : value),
    z.coerce
      .number("Enter your years of experience.")
      .int("Years of experience must be a whole number.")
      .min(0, "Years of experience cannot be negative.")
      .max(60, "Years of experience must be 60 or fewer."),
  ),
  cover_note: z
    .string()
    .trim()
    .min(20, "Cover note must be at least 20 characters.")
    .max(2000, "Cover note must be 2000 characters or fewer."),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const applicationIdSchema = z.string().uuid("Invalid application ID.");
export const applicationStatusSchema = z.enum([
  "New",
  "Reviewed",
  "Shortlisted",
  "Rejected",
]);

export function getCvExtension(filename: string): CvExtension | null {
  const extension = filename.split(".").pop()?.toLowerCase();
  return CV_EXTENSIONS.includes(extension as CvExtension)
    ? (extension as CvExtension)
    : null;
}

export function validateCvFile(file: File): string | null {
  if (!file || file.size === 0) return "Choose a CV file to upload.";
  if (file.size > CV_MAX_BYTES) return "CV must be 5 MB or smaller.";
  if (!getCvExtension(file.name)) {
    return "Only PDF, DOC, and DOCX files are allowed.";
  }
  if (file.type && !CV_MIME_TYPES.includes(file.type as (typeof CV_MIME_TYPES)[number])) {
    return "The selected file type is not supported.";
  }
  return null;
}

function bytesToLatin1(bytes: Uint8Array): string {
  let result = "";
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    result += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return result;
}

export function validateCvContents(
  bytes: Uint8Array,
  extension: CvExtension,
): boolean {
  if (extension === "pdf") {
    return (
      bytes.length >= 5 &&
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }

  if (extension === "doc") {
    const oleSignature = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
    return (
      bytes.length >= oleSignature.length &&
      oleSignature.every((byte, index) => bytes[index] === byte)
    );
  }

  const zipSignature = [0x50, 0x4b, 0x03, 0x04];
  const contents = bytesToLatin1(bytes);
  return (
    bytes.length >= zipSignature.length &&
    zipSignature.every((byte, index) => bytes[index] === byte) &&
    contents.includes("[Content_Types].xml") &&
    contents.includes("word/document.xml")
  );
}

export function csvCell(value: string | number): string {
  const text = String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}
