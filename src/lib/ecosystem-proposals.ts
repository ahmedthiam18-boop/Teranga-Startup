import { z } from "zod";
import { ORG_CATEGORIES } from "./ecosystem";
import { safeOfficialUrl } from "./public-opportunities";

const text = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, `Au moins ${min} caractères requis.`)
    .max(max)
    // eslint-disable-next-line no-control-regex -- control characters are intentionally rejected
    .refine((v) => !/[<>\u0000-\u001f\u007f]/.test(v), "Texte brut requis, sans balises HTML.");
const url = z
  .string()
  .trim()
  .max(300)
  .refine(
    (v) =>
      safeOfficialUrl(v) !== null &&
      /^https?:\/\/[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?(:[0-9]{1,5})?([/?#][^\s<>]*)?$/.test(v),
    "Adresse http(s) valide, sans identifiants, requise.",
  );
export const proposalSchema = z
  .object({
    name: text(2, 120),
    category: z.enum(ORG_CATEGORIES),
    city: text(2, 80),
    region: text(2, 80),
    website: url,
    description: text(20, 2000),
    source_url: url,
  })
  .strict();
export type ProposalForm = z.infer<typeof proposalSchema>;
export const emptyProposal: ProposalForm = {
  name: "",
  category: "incubateur",
  city: "",
  region: "",
  website: "",
  description: "",
  source_url: "",
};
export const proposalDecisionSchema = z
  .object({
    id: z.string().uuid(),
    decision: z.enum(["approved", "rejected"]),
    note: z
      .string()
      .trim()
      .max(1000)
      .refine((v) => !/[<>]/.test(v), "Texte brut requis."),
  })
  .strict()
  .refine((v) => v.decision !== "rejected" || v.note.length >= 3, {
    message: "Motif de rejet requis.",
    path: ["note"],
  });
export function canReviewProposal(status: string) {
  return status === "pending";
}

export async function requireProposalAdmin(
  rpc: (
    name: "has_role",
    args: { _user_id: string; _role: "admin" },
  ) => PromiseLike<{ data: unknown; error: unknown }>,
  userId: string,
) {
  const r = await rpc("has_role", { _user_id: userId, _role: "admin" });
  if (r.error || r.data !== true) throw new Error("Accès réservé aux administrateurs.");
}
