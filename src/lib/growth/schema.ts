import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

export type GrowthTask = Database["public"]["Tables"]["growth_tasks"]["Row"];
export const channels = ["LinkedIn", "Facebook", "Instagram", "TikTok"] as const;
export const taskTypes = [
  "Contenu",
  "Stratégie",
  "Campagne",
  "Communauté",
  "Partenariat",
  "FAQ",
] as const;
export const audiences = [
  "Porteurs d’idée",
  "Entrepreneurs",
  "Startups",
  "Investisseurs",
  "Structures d’accompagnement",
] as const;
export const statuses: Record<string, string> = {
  draft: "Brouillon",
  pending: "En attente",
  approved: "Approuvé",
  rejected: "Rejeté",
  executed: "Exécuté",
};
export const proposalSchema = z
  .object({
    title: z.string().trim().min(3).max(200),
    task_type: z.enum(taskTypes),
    objective: z.string().trim().min(3).max(2000),
    audience: z.string().min(2).max(500),
    channel: z.enum(channels),
    tone: z.string().min(2).max(500),
    body: z.string().max(30000).default(""),
    format: z.enum(["Post", "Carrousel", "Reel", "Story"]).optional(),
    pillar: z
      .enum([
        "",
        "opportunites",
        "conseils",
        "portraits",
        "fonctionnalites",
        "communaute",
        "territoires",
      ])
      .optional(),
    hook: z.string().max(500).optional(),
    hashtags: z.string().max(1000).optional(),
    visual_brief: z.string().max(4000).optional(),
    cta_url: z
      .string()
      .max(2000)
      .refine((value) => {
        if (!value) return true;
        try {
          const url = new URL(value);
          return url.protocol === "https:" && !url.username && !url.password;
        } catch {
          return false;
        }
      }, "Adresse HTTPS publique requise")
      .optional(),
  })
  .refine(
    (p) => p.channel !== "TikTok" || p.format === "Reel",
    "TikTok : vidéo courte uniquement, autres formats non vérifiés",
  );
export const decisionSchema = z
  .object({
    id: z.string().uuid(),
    decision: z.enum(["approved", "rejected", "correction"]),
    comment: z.string().max(4000).default(""),
  })
  .refine((d) => d.decision === "approved" || d.comment.trim().length > 0, "Un motif est requis");
export function canTransition(from: string, to: string, explicitDecision = false) {
  if (to === "executed") return false;
  if (to === "pending") return ["draft", "rejected"].includes(from);
  if (to === "approved" || to === "rejected") return from === "pending" && explicitDecision;
  return to === "draft" && ["pending", "approved", "rejected"].includes(from);
}
