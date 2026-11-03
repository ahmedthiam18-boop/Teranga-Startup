import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { Field, FormError, Loading, inputCls } from "@/components/teranga/AuthUi";
import { supabase } from "@/integrations/supabase/client";
import {
  profileSchema,
  ROLE_LABEL,
  profileUpdatePayload,
  missingProfileFields,
} from "@/lib/profiles";
import { useProfile } from "@/lib/auth";
import { EntrepreneurProfileSection } from "@/components/teranga/EntrepreneurProfileSection";

export const Route = createFileRoute("/_authenticated/profil")({
  head: () => ({
    meta: [
      { title: "Mon profil — TERANGA STARTUP" },
      { name: "description", content: "Gérez les informations de votre compte TERANGA STARTUP." },
      { property: "og:title", content: "Mon profil — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Gérez les informations de votre compte TERANGA STARTUP.",
      },
    ],
  }),
  component: ProfilPage,
});

function ProfilPage() {
  const { data: profile, isLoading, error, refetch } = useProfile();
  const qc = useQueryClient();
  const [err, setErr] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<z.infer<typeof profileSchema>>({ resolver: zodResolver(profileSchema) });
  useEffect(() => {
    if (profile) reset({ fullName: profile.full_name, phone: profile.phone ?? "" });
  }, [profile, reset]);

  const onSubmit = handleSubmit(async (d) => {
    if (!profile) return;
    setErr(null);
    const { data: saved, error: e } = await supabase
      .from("profiles")
      .update(profileUpdatePayload(d))
      .eq("id", profile.id)
      .select("id")
      .maybeSingle();
    if (e || !saved)
      return setErr("Impossible d'enregistrer. Vérifiez votre connexion puis réessayez.");
    await qc.invalidateQueries({ queryKey: ["profile"] });
    toast.success("Profil mis à jour.");
  });

  return (
    <>
      <PageHeader
        eyebrow="Profil"
        title="Mon profil"
        description="Ces informations sont privées : vous seul pouvez les consulter et les modifier."
      />
      <section className="container-page max-w-3xl py-12">
        {isLoading ? (
          <Loading />
        ) : error ? (
          <div className="space-y-4">
            <FormError message="Impossible de charger votre profil." />
            <Button variant="outline" onClick={() => refetch()}>
              Réessayer
            </Button>
          </div>
        ) : !profile ? (
          <FormError message="Profil introuvable. Déconnectez-vous puis reconnectez-vous." />
        ) : (
          <form
            noValidate
            onSubmit={onSubmit}
            className="grid gap-5 rounded-3xl border bg-card p-6 shadow-soft md:grid-cols-2 md:p-8"
          >
            <div className="md:col-span-2 space-y-3">
              {missingProfileFields(profile).length > 0 ? (
                <p className="rounded-2xl border border-accent/40 bg-accent/10 p-3 text-sm">
                  À compléter : {missingProfileFields(profile).join(", ")}.
                </p>
              ) : (
                <p className="rounded-2xl border border-primary/30 bg-primary/5 p-3 text-sm">
                  Profil complet.
                </p>
              )}
              <FormError message={err} />
            </div>
            <Field label="Nom complet" error={errors.fullName?.message}>
              <input className={inputCls} {...register("fullName")} />
            </Field>
            <Field label="Téléphone (facultatif)" error={errors.phone?.message}>
              <input className={inputCls} placeholder="+221 77 123 45 67" {...register("phone")} />
            </Field>
            <Field label="Email" hint="Non modifiable ici">
              <input className={inputCls} value={profile.email} disabled readOnly />
            </Field>
            <Field label="Type de profil" hint="Non modifiable">
              <input className={inputCls} value={ROLE_LABEL[profile.role]} disabled readOnly />
            </Field>
            <p className="text-xs text-muted-foreground md:col-span-2">
              Dernière mise à jour :{" "}
              {new Date(profile.updated_at).toLocaleDateString("fr-FR", { dateStyle: "long" })}
            </p>
            <div className="md:col-span-2">
              <Button type="submit" size="lg" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? "Enregistrement…" : "Enregistrer"}
              </Button>
            </div>
          </form>
        )}
        {profile && <EntrepreneurProfileSection />}
      </section>
    </>
  );
}
