// Shared rules for real (database) opportunities. Demo fiches use "demo-*" ids and are never real.
export const APPLICATION_STATUS_LABEL = {
  draft: "Brouillon",
  submitted: "Soumise",
  under_review: "En cours d'étude",
  accepted: "Acceptée",
  rejected: "Refusée",
  withdrawn: "Retirée",
} as const;
export type ApplicationStatus = keyof typeof APPLICATION_STATUS_LABEL;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
/** Only database opportunities (UUIDs) can be saved or applied to; demo ids are rejected. */
export const isRealOpportunityId = (id: string) => UUID.test(id);

/** Mirrors the database guard: what a candidate (not an admin) may do. */
export function candidateCanTransition(from: ApplicationStatus, to: ApplicationStatus) {
  return (
    (from === "draft" && to === "submitted") ||
    ((from === "submitted" || from === "under_review") && to === "withdrawn")
  );
}
/** Mirrors review_application: admin decisions. Rejection needs a reason. */
export function adminCanReview(from: ApplicationStatus, to: ApplicationStatus, note = "") {
  if (to === "rejected" && !note.trim()) return false;
  if (from === "submitted") return ["under_review", "accepted", "rejected"].includes(to);
  if (from === "under_review") return to === "accepted" || to === "rejected";
  return false;
}
