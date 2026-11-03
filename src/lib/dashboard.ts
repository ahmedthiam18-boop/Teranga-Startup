import { APPLICATION_STATUS_LABEL, type ApplicationStatus } from "./opportunities";
import { missingProfileFields } from "./profiles";
import { maturity, type Answers } from "./diagnostic";

export const APPLICATION_STATUSES = Object.keys(APPLICATION_STATUS_LABEL) as ApplicationStatus[];

/** Counts every known status, including zeros, from the caller's own applications. */
export function countApplicationsByStatus(rows: { status: string }[]) {
  const counts = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0])) as Record<
    ApplicationStatus,
    number
  >;
  for (const r of rows) if (r.status in counts) counts[r.status as ApplicationStatus] += 1;
  return counts;
}

/** Greeting uses only the stored name; never invents one. */
export function greetingName(fullName: string | null | undefined) {
  const first = (fullName ?? "").trim().split(/\s+/)[0];
  return first && first.length >= 2 ? first : null;
}

/** Profile completion over fields that really exist: personal profile + entrepreneur profile. */
export function profileCompletion(
  profile: { full_name: string; phone: string | null } | null | undefined,
  entrepreneur: { sector: string; region: string } | null | undefined,
) {
  const missing = profile ? missingProfileFields(profile) : ["Nom complet", "Téléphone"];
  if (!entrepreneur || !entrepreneur.sector.trim() || !entrepreneur.region.trim())
    missing.push("Profil entrepreneurial");
  const total = 3;
  return { missing, done: total - missing.length, total, complete: missing.length === 0 };
}

export function diagnosticSummary(d: { status: string; answers: Answers } | null | undefined) {
  if (!d) return { state: "none" as const, level: null };
  if (d.status !== "completed") return { state: "draft" as const, level: null };
  return { state: "completed" as const, level: maturity(d.answers).level.label };
}
