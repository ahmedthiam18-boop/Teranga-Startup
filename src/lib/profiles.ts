import { z } from "zod";

// Profils enregistrés UNIQUEMENT sur cet appareil (localStorage) tant que la base de données n'est pas connectée.
export const SECTORS = ["Agriculture", "Numérique", "Commerce", "Santé", "Éducation", "Finance", "Industrie", "Autre"] as const;
export const STAGES = ["Idée", "Prototype", "Lancement", "Croissance"] as const;
export const REGIONS = ["Dakar", "Thiès", "Saint-Louis", "Kaolack", "Ziguinchor", "Diourbel", "Louga", "Tambacounda", "Autre"] as const;

const base = {
  fullName: z.string().trim().min(2, "Indiquez votre nom complet").max(100),
  email: z.string().trim().email("Adresse email invalide").max(255),
  phone: z.string().trim().regex(/^\+?[0-9 ]{9,15}$/, "Numéro invalide (ex. +221 77 123 45 67)"),
  region: z.enum(REGIONS, { errorMap: () => ({ message: "Choisissez une région" }) }),
};

export const entrepreneurSchema = z.object({
  ...base,
  projectName: z.string().trim().min(2, "Nom du projet requis").max(100),
  sector: z.enum(SECTORS, { errorMap: () => ({ message: "Choisissez un secteur" }) }),
  stage: z.enum(STAGES, { errorMap: () => ({ message: "Choisissez un stade" }) }),
  description: z.string().trim().min(20, "Décrivez votre projet en 20 caractères minimum").max(1000),
});

export const investorSchema = z.object({
  ...base,
  organization: z.string().trim().min(2, "Structure requise").max(100),
  sectors: z.string().trim().min(2, "Indiquez au moins un secteur").max(200),
  ticket: z.enum(["< 5 M FCFA", "5 – 50 M FCFA", "50 – 250 M FCFA", "> 250 M FCFA"], { errorMap: () => ({ message: "Choisissez un ticket" }) }),
  thesis: z.string().trim().min(20, "Décrivez votre thèse en 20 caractères minimum").max(1000),
});

export type EntrepreneurProfile = z.infer<typeof entrepreneurSchema>;
export type InvestorProfile = z.infer<typeof investorSchema>;

const KEY = { entrepreneur: "teranga.profile.entrepreneur", investor: "teranga.profile.investor" } as const;

export function saveProfile(kind: keyof typeof KEY, data: unknown) {
  localStorage.setItem(KEY[kind], JSON.stringify(data));
}
export function loadProfile<T>(kind: keyof typeof KEY): T | null {
  try {
    const raw = localStorage.getItem(KEY[kind]);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
