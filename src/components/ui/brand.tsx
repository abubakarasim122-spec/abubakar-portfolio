import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";

export function Brand({
  href = "/",
  tone = "dark",
}: {
  href?: string;
  tone?: "dark" | "light";
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2.5 rounded-lg text-sm font-semibold tracking-tight ${
        tone === "light" ? "text-white" : "text-slate-950"
      }`}
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
        <BriefcaseBusiness aria-hidden="true" className="size-4.5" />
      </span>
      <span>Northstar Careers</span>
    </Link>
  );
}
