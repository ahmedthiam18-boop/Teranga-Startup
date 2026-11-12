import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  proposalSchema,
  proposalDecisionSchema,
  requireProposalAdmin,
} from "./ecosystem-proposals";

export const submitProposal = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => proposalSchema.parse(input))
  .handler(async ({ data }) => {
    const { publicClient } = await import("./public-opportunities.server");
    const r = await publicClient().rpc("submit_ecosystem_proposal", {
      p_name: data.name,
      p_category: data.category,
      p_city: data.city,
      p_region: data.region,
      p_website: data.website,
      p_description: data.description,
      p_source_url: data.source_url,
    });
    if (r.error) throw new Error("La proposition n’a pas pu être reçue. Réessayez plus tard.");
    return { received: true };
  });
export const listProposals = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireProposalAdmin((n, a) => context.supabase.rpc(n, a), context.userId);
    const r = await context.supabase
      .from("ecosystem_proposals")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (r.error) throw new Error("Propositions indisponibles.");
    return r.data;
  });
export const proposalEvents = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).strict().parse(input))
  .handler(async ({ context, data }) => {
    await requireProposalAdmin((n, a) => context.supabase.rpc(n, a), context.userId);
    const r = await context.supabase
      .from("ecosystem_proposal_events")
      .select("id,action,note,created_at,actor_id")
      .eq("proposal_id", data.id)
      .order("created_at", { ascending: false });
    if (r.error) throw new Error("Historique indisponible.");
    return r.data;
  });
export const reviewProposal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => proposalDecisionSchema.parse(input))
  .handler(async ({ context, data }) => {
    await requireProposalAdmin((n, a) => context.supabase.rpc(n, a), context.userId);
    const r = await context.supabase.rpc("review_ecosystem_proposal", {
      p_id: data.id,
      p_decision: data.decision,
      p_note: data.note,
    });
    if (r.error)
      throw new Error(
        /déjà|doublon|existe|introuvable|Motif/.test(r.error.message)
          ? r.error.message
          : "Décision impossible. Réessayez.",
      );
    return r.data;
  });
export const saveProposalNotes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        notes: z
          .string()
          .max(4000)
          .refine((v) => !/[<>]/.test(v)),
      })
      .strict()
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    await requireProposalAdmin((n, a) => context.supabase.rpc(n, a), context.userId);
    const r = await context.supabase.rpc("save_ecosystem_proposal_notes", {
      p_id: data.id,
      p_notes: data.notes,
    });
    if (r.error) throw new Error("Notes non enregistrées. Réessayez.");
    return null;
  });
