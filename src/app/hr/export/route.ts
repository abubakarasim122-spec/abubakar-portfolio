import { getApplications } from "@/lib/applications";
import { csvCell } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const applications = await getApplications({
    query: searchParams.get("q") ?? undefined,
    position: searchParams.get("position") ?? undefined,
    status: searchParams.get("status") ?? undefined,
  });

  const header = [
    "Full name",
    "Email",
    "Phone",
    "Position",
    "Years of experience",
    "Cover note",
    "Status",
    "Applied at (UTC)",
  ];
  const rows = applications.map((application) => [
    application.full_name,
    application.email,
    application.phone,
    application.position,
    application.experience_years,
    application.cover_note,
    application.status,
    application.created_at,
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => csvCell(cell)).join(","))
    .join("\r\n");

  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="applications-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
