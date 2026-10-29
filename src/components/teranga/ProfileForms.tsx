import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  entrepreneurSchema, investorSchema, saveProfile, SECTORS, STAGES, REGIONS,
  type EntrepreneurProfile, type InvestorProfile,
} from "@/lib/profiles";

const inputCls = "w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/30";

function Field({ label, error, children }: { label: string; error?: string | undefined; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium">{label}</span>
      {children}
      {error && <span role="alert" className="mt-1 block text-xs text-destructive">{error}</span>}
    </label>
  );
}

function Confirmation({ title, to, cta, onReset }: { title: string; to: "/dashboard" | "/investisseur"; cta: string; onReset: () => void }) {
  return (
    <div className="rounded-3xl border bg-card p-8 text-center shadow-soft" role="status">
      <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
      <h2 className="mt-4 text-2xl font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Votre profil est enregistré <strong>sur cet appareil uniquement</strong>. Les comptes en ligne ne sont pas encore activés.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button asChild><Link to={to}>{cta}</Link></Button>
        <Button variant="outline" onClick={onReset}>Modifier</Button>
      </div>
    </div>
  );
}

export function EntrepreneurForm() {
  const [done, setDone] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<EntrepreneurProfile>({ resolver: zodResolver(entrepreneurSchema) });
  if (done) return <Confirmation title="Profil entrepreneur créé !" to="/dashboard" cta="Voir mon tableau de bord" onReset={() => setDone(false)} />;
  return (
    <form noValidate onSubmit={handleSubmit((d) => { saveProfile("entrepreneur", d); setDone(true); })} className="grid gap-5 rounded-3xl border bg-card p-6 shadow-soft md:grid-cols-2 md:p-8">
      <Field label="Nom complet" error={errors.fullName?.message}><input className={inputCls} {...register("fullName")} /></Field>
      <Field label="Email" error={errors.email?.message}><input type="email" className={inputCls} {...register("email")} /></Field>
      <Field label="Téléphone" error={errors.phone?.message}><input className={inputCls} placeholder="+221 77 123 45 67" {...register("phone")} /></Field>
      <Field label="Région" error={errors.region?.message}>
        <select className={inputCls} defaultValue="" {...register("region")}><option value="" disabled>Choisir…</option>{REGIONS.map((r) => <option key={r}>{r}</option>)}</select>
      </Field>
      <Field label="Nom du projet / de la startup" error={errors.projectName?.message}><input className={inputCls} {...register("projectName")} /></Field>
      <Field label="Secteur" error={errors.sector?.message}>
        <select className={inputCls} defaultValue="" {...register("sector")}><option value="" disabled>Choisir…</option>{SECTORS.map((r) => <option key={r}>{r}</option>)}</select>
      </Field>
      <Field label="Stade du projet" error={errors.stage?.message}>
        <select className={inputCls} defaultValue="" {...register("stage")}><option value="" disabled>Choisir…</option>{STAGES.map((r) => <option key={r}>{r}</option>)}</select>
      </Field>
      <div className="md:col-span-2">
        <Field label="Description du projet" error={errors.description?.message}><textarea rows={4} className={inputCls} {...register("description")} /></Field>
      </div>
      <div className="md:col-span-2"><Button type="submit" size="lg" disabled={isSubmitting}>Créer mon profil entrepreneur</Button></div>
    </form>
  );
}

export function InvestorForm() {
  const [done, setDone] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<InvestorProfile>({ resolver: zodResolver(investorSchema) });
  if (done) return <Confirmation title="Profil investisseur créé !" to="/investisseur" cta="Voir l'espace investisseur" onReset={() => setDone(false)} />;
  return (
    <form noValidate onSubmit={handleSubmit((d) => { saveProfile("investor", d); setDone(true); })} className="grid gap-5 rounded-3xl border bg-card p-6 shadow-soft md:grid-cols-2 md:p-8">
      <Field label="Nom complet" error={errors.fullName?.message}><input className={inputCls} {...register("fullName")} /></Field>
      <Field label="Email" error={errors.email?.message}><input type="email" className={inputCls} {...register("email")} /></Field>
      <Field label="Téléphone" error={errors.phone?.message}><input className={inputCls} placeholder="+221 77 123 45 67" {...register("phone")} /></Field>
      <Field label="Région" error={errors.region?.message}>
        <select className={inputCls} defaultValue="" {...register("region")}><option value="" disabled>Choisir…</option>{REGIONS.map((r) => <option key={r}>{r}</option>)}</select>
      </Field>
      <Field label="Structure / fonds" error={errors.organization?.message}><input className={inputCls} {...register("organization")} /></Field>
      <Field label="Ticket d'investissement" error={errors.ticket?.message}>
        <select className={inputCls} defaultValue="" {...register("ticket")}><option value="" disabled>Choisir…</option>{["< 5 M FCFA", "5 – 50 M FCFA", "50 – 250 M FCFA", "> 250 M FCFA"].map((r) => <option key={r}>{r}</option>)}</select>
      </Field>
      <div className="md:col-span-2"><Field label="Secteurs ciblés" error={errors.sectors?.message}><input className={inputCls} placeholder="AgriTech, FinTech…" {...register("sectors")} /></Field></div>
      <div className="md:col-span-2"><Field label="Thèse d'investissement" error={errors.thesis?.message}><textarea rows={4} className={inputCls} {...register("thesis")} /></Field></div>
      <div className="md:col-span-2"><Button type="submit" size="lg" disabled={isSubmitting}>Créer mon profil investisseur</Button></div>
    </form>
  );
}
