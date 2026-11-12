import { z } from "zod";

export const COURSE_SLUGS = [
  "de-lidee-au-projet-entrepreneurial",
  "creer-formaliser-entreprise-senegal",
  "etude-de-marche-strategie-commerciale",
  "business-plan-previsionnel-financier",
  "rechercher-financement-preparer-dossier",
  "marketing-digital-reseaux-sociaux",
  "developper-ventes-negocier-fideliser-clients",
  "gerer-entreprise-quotidien-organisation-pilotage",
  "recruter-manager-developper-equipe",
  "developper-entreprise-croissance-partenariats-marches",
] as const;
export const progressInput = z
  .object({
    courseSlug: z.enum(COURSE_SLUGS),
    lessonId: z.string().regex(/^[A-Za-z0-9_.-]{1,80}$/),
  })
  .strict();

/** Keep only known lessons, deduplicated, in course order. */
export function mergeProgress(order: readonly string[], ...lists: readonly string[][]) {
  const set = new Set(lists.flat());
  return order.filter((id) => set.has(id));
}
