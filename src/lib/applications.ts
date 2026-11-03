import { z } from "zod";
import { APPLICATION_STATUS_LABEL, type ApplicationStatus } from "./opportunities";
import type { Json } from "@/integrations/supabase/types";

export { APPLICATION_STATUS_LABEL };
export const applicationIdSchema = z.object({ id: z.string().uuid() });
export const draftSchema = z.object({ opportunityId: z.string().uuid() });
export const applicationFormSchema = z
  .object({
    id: z.string().uuid(),
    pitch: z.string().trim().max(10000, "La motivation est limitée à 10 000 caractères."),
    criteria_answers: z.record(z.string().uuid(), z.boolean()),
    submit: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.submit && !data.pitch.trim())
      ctx.addIssue({
        code: "custom",
        path: ["pitch"],
        message: "Renseignez votre motivation avant de soumettre.",
      });
  });
export const reviewSchema = z
  .object({
    id: z.string().uuid(),
    decision: z.enum(["under_review", "accepted", "rejected"]),
    note: z.string().trim().max(4000, "Le commentaire est limité à 4 000 caractères."),
  })
  .superRefine((data, ctx) => {
    if (data.decision === "rejected" && !data.note)
      ctx.addIssue({ code: "custom", path: ["note"], message: "Indiquez le motif du refus." });
  });
export function applicationOpen(status: string, deadline: string | null, today: string) {
  return status === "published" && (!deadline || deadline >= today);
}
export function motivationLabel(type?: string) {
  if (type === "Formation") return "Votre motivation et vos objectifs de formation";
  if (type === "Financement") return "Votre projet et l’utilisation prévue du financement";
  return "Votre projet et votre motivation";
}
export type ApplicationForm = z.infer<typeof applicationFormSchema>;
export type ApplicationRow = {
  id: string;
  user_id: string;
  opportunity_id: string;
  status: ApplicationStatus;
  pitch: string;
  criteria_answers: Json;
  submitted_at: string | null;
  reviewed_by: string | null;
  review_note: string;
  created_at: string;
  updated_at: string;
  opportunities: {
    id: string;
    title: string;
    type: string;
    status: string;
    deadline: string | null;
    opportunity_criteria: { id: string; label: string; position: number }[];
  } | null;
};
export type ApplicationEvent = {
  id: string;
  from_status: ApplicationStatus | null;
  to_status: ApplicationStatus;
  actor_id: string | null;
  note: string;
  created_at: string;
};
