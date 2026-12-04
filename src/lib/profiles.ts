import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

export type ProductRole = Database["public"]["Enums"]["product_role"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

// Rôles sélectionnables publiquement. "admin" n'en fait jamais partie.
export const ROLES: { value: ProductRole; label: string }[] = [
  { value: "entrepreneur", label: "Entrepreneur" },
  { value: "startup", label: "Startup" },
  { value: "investor", label: "Investisseur" },
  { value: "partner", label: "Partenaire" },
  { value: "institution", label: "Institution" },
];
export const ROLE_LABEL: Record<ProductRole, string> = Object.fromEntries(
  ROLES.map((r) => [r.value, r.label]),
) as Record<ProductRole, string>;

const phone = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || /^\+?[0-9 ]{9,19}$/.test(v),
    "Numéro invalide (ex. +221 77 123 45 67)",
  );
const password = z.string().min(8, "8 caractères minimum").max(72, "72 caractères maximum");
const email = z.string().trim().email("Adresse email invalide").max(255);

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(2, "Indiquez votre nom complet").max(100),
    email,
    phone,
    role: z.enum(["entrepreneur", "startup", "investor", "partner", "institution"], {
      errorMap: () => ({ message: "Choisissez un profil" }),
    }),
    password,
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "Les mots de passe ne correspondent pas",
  });

export const signInSchema = z.object({ email, password: z.string().min(1, "Mot de passe requis") });
export const forgotSchema = z.object({ email });
export const resetSchema = z
  .object({ password, confirm: z.string() })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "Les mots de passe ne correspondent pas",
  });
export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Indiquez votre nom complet").max(100),
  phone,
});

export type SignUpInput = z.infer<typeof signUpSchema>;

/** Traduit les erreurs d'authentification en messages français compréhensibles. */
export function authErrorFr(message: string | undefined): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login")) return "Email ou mot de passe incorrect.";
  if (m.includes("email not confirmed")) return "Confirmez d'abord votre email via le lien reçu.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Un compte existe déjà avec cet email.";
  if (m.includes("weak") || m.includes("pwned"))
    return "Mot de passe trop faible ou déjà compromis. Choisissez-en un autre.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Trop de tentatives. Patientez quelques minutes.";
  if (m.includes("same password") || m.includes("different from the old"))
    return "Le nouveau mot de passe doit être différent de l'ancien.";
  if (m.includes("fetch") || m.includes("network"))
    return "Connexion impossible. Vérifiez votre réseau.";
  return "Une erreur est survenue. Réessayez.";
}

/** Construit la mise à jour autorisée : uniquement nom et téléphone (jamais rôle, email ou id). */
export function profileUpdatePayload(d: z.infer<typeof profileSchema>): {
  full_name: string;
  phone: string | null;
} {
  const phone = d.phone.trim().replace(/\s+/g, " ");
  return { full_name: d.fullName.trim(), phone: phone === "" ? null : phone };
}

/** Champs existants du profil encore à compléter (aucun champ supposé). */
export function missingProfileFields(p: Pick<Profile, "full_name" | "phone">): string[] {
  const out: string[] = [];
  if (p.full_name.trim().length < 2) out.push("Nom complet");
  if (!p.phone) out.push("Téléphone");
  return out;
}
