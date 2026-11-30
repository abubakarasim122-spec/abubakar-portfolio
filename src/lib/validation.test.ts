import assert from "node:assert/strict";
import test from "node:test";
import {
  applicationSchema,
  csvCell,
  getCvExtension,
  validateCvContents,
  validateCvFile,
} from "@/lib/validation";

const validApplication = {
  full_name: "Jordan Avery",
  email: "jordan@example.com",
  phone: "+1 (555) 010-2040",
  position: "Full-stack Engineer",
  experience_years: "4",
  cover_note: "I would love to build thoughtful products with this team.",
};

test("accepts a valid application and coerces experience", () => {
  const result = applicationSchema.safeParse(validApplication);
  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.experience_years, 4);
});

test("rejects invalid email and empty experience", () => {
  const result = applicationSchema.safeParse({
    ...validApplication,
    email: "not-an-email",
    experience_years: "",
  });
  assert.equal(result.success, false);
  if (!result.success) {
    const fields = result.error.flatten().fieldErrors;
    assert.ok(fields.email?.length);
    assert.ok(fields.experience_years?.length);
  }
});

test("rejects unsupported positions and short cover notes", () => {
  const result = applicationSchema.safeParse({
    ...validApplication,
    position: "Astronaut",
    cover_note: "Too short",
  });
  assert.equal(result.success, false);
});

test("validates CV extension and browser file size", () => {
  assert.equal(getCvExtension("resume.PDF"), "pdf");
  assert.equal(getCvExtension("resume.exe"), null);
  assert.equal(
    validateCvFile(new File(["%PDF-1.7"], "resume.pdf", { type: "application/pdf" })),
    null,
  );
  assert.match(
    validateCvFile(new File(["x"], "resume.txt", { type: "text/plain" })) ?? "",
    /Only PDF/,
  );
  assert.match(
    validateCvFile(
      new File([new Uint8Array(5 * 1024 * 1024 + 1)], "large.pdf", {
        type: "application/pdf",
      }),
    ) ?? "",
    /5 MB or smaller/,
  );
});

test("validates PDF and legacy DOC signatures", () => {
  const pdf = new TextEncoder().encode("%PDF-1.7\n");
  assert.equal(validateCvContents(pdf, "pdf"), true);
  assert.equal(validateCvContents(new TextEncoder().encode("not pdf"), "pdf"), false);

  const doc = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0]);
  assert.equal(validateCvContents(doc, "doc"), true);
  assert.equal(validateCvContents(new Uint8Array([1, 2, 3]), "doc"), false);
});

test("requires DOCX zip and Word document markers", () => {
  const docx = new TextEncoder().encode(
    "PK\u0003\u0004[Content_Types].xmlword/document.xml",
  );
  assert.equal(validateCvContents(docx, "docx"), true);
  assert.equal(
    validateCvContents(new TextEncoder().encode("PK\u0003\u0004word/document.xml"), "docx"),
    false,
  );
});

test("neutralizes spreadsheet formula prefixes in CSV exports", () => {
  assert.equal(csvCell("=1+1"), "\"'=1+1\"");
  assert.equal(csvCell("Normal name"), '"Normal name"');
  assert.equal(csvCell('A "quoted" value'), '"A ""quoted"" value"');
});
