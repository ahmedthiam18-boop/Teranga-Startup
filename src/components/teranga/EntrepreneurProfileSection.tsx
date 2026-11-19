import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FormError, Loading, inputCls } from "@/components/teranga/AuthUi";
import { useAuth } from "@/lib/auth";
import {
  STAGES,
  entrepreneurProfileSchema,
  type EntrepreneurProfileInput,
} from "@/lib/entrepreneur-profiles";
import {
  getMyEntrepreneurProfile,
  saveMyEntrepreneurProfile,
} from "@/lib/entrepreneur-profiles.functions";

const EMPTY: EntrepreneurProfileInput = {
  sector: "",
  stage: "idee",
  region: "",
  department: "",
  commune: "",
  description: "",
  website: "",
  isPublic: false,
};

export function EntrepreneurProfileSection() {
  const { session } = useAuth();
  const uid = session?.user.id;
  const qc = useQueryClient();
  const getFn = useServerFn(getMyEntrepreneurProfile);
  const saveFn = useServerFn(saveMyEntrepreneurProfile);
  const key = ["entrepreneur-profile", uid];
  const q = useQuery({ queryKey: key, enabled: !!uid, queryFn: () => getFn() });
  const [err, setErr] = useState<string | null>(null);
  const form = useForm<EntrepreneurProfileInput>({
    resolver: zodResolver(entrepreneurProfileSchema),
    defaultValues: EMPTY,
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = form;

  useEffect(() => {
    if (q.data)
      reset({
        sector: q.data.sector,
        stage: q.data.stage as EntrepreneurProfileInput["stage"],
        region: q.data.region,
        department: q.data.department,
        commune: q.data.commune,
        description: q.data.description,
        website: q.data.website ?? "",
        isPublic: q.data.is_public,
      });
  }, [q.data, reset]);

  const onSubmit = handleSubmit(async (d) => {
    setErr(null);
    try {
      const saved = await saveFn({ data: d });
      qc.setQueryData(key, saved);
      toast.success("Profil entrepreneurial enregistré.");
    } catch {
      setErr("Impossible d'enregistrer. Vérifiez votre connexion puis réessayez.");
    }
  });

  return (
    <div className="mt-10">
      <h2 className="font-display text-2xl font-bold">Profil entrepreneurial</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Décrivez votre projet. Il reste privé tant que vous ne le rendez pas visible.
      </p>
      <div className="mt-5">
        {q.isLoading ? (
          <Loading />
        ) : q.error ? (
          <div className="space-y-4">
            <FormError message="Impossible de charger votre profil entrepreneurial." />
            <Button variant="outline" onClick={() => q.refetch()}>
              Réessayer
            </Button>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={onSubmit}
            aria-label="Profil entrepreneurial"
            className="grid gap-5 rounded-3xl border bg-card p-6 shadow-soft md:grid-cols-2 md:p-8"
          >
            <div className="md:col-span-2 space-y-3">
              {!q.data && (
                <p className="rounded-2xl border border-accent/40 bg-accent/10 p-3 text-sm">
                  Aucun profil entrepreneurial pour l'instant. Remplissez le formulaire pour le
                  créer.
                </p>
              )}
              <FormError message={err} />
            </div>
            <Field label="Secteur" error={errors.sector?.message}>
              <input
                className={inputCls}
                placeholder="Agritech, santé, fintech…"
                {...register("sector")}
              />
            </Field>
            <Field label="Stade" error={errors.stage?.message}>
              <select className={inputCls} {...register("stage")}>
                {STAGES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Région" error={errors.region?.message}>
              <input className={inputCls} placeholder="Dakar, Thiès…" {...register("region")} />
            </Field>
            <Field label="Site web (facultatif)" error={errors.website?.message}>
              <input
                className={inputCls}
                placeholder="https://monprojet.sn"
                {...register("website")}
              />
            </Field>
            <Field label="Département (facultatif)" error={errors.department?.message}>
              <input className={inputCls} maxLength={80} {...register("department")} />
            </Field>
            <Field label="Commune (facultatif)" error={errors.commune?.message}>
              <input className={inputCls} maxLength={80} {...register("commune")} />
            </Field>
            <div className="md:col-span-2">
              <Field label="Description (facultatif)" error={errors.description?.message}>
                <textarea
                  rows={4}
                  className={inputCls + " min-h-28 py-3"}
                  {...register("description")}
                />
              </Field>
            </div>
            <label className="flex items-start gap-3 rounded-2xl border p-4 text-sm md:col-span-2">
              <input
                type="checkbox"
                className="mt-1 size-4 accent-primary"
                {...register("isPublic")}
              />
              <span>
                <span className="font-semibold">Rendre ce profil visible publiquement</span>
                <br />
                <span className="text-muted-foreground">
                  Seuls le secteur, le stade, la région, la description et le site web seront
                  visibles. Votre nom, email et téléphone restent toujours privés.
                </span>
              </span>
            </label>
            {q.data && (
              <p className="text-xs text-muted-foreground md:col-span-2">
                Visibilité actuelle : {q.data.is_public ? "public" : "privé"} · mis à jour le{" "}
                {new Date(q.data.updated_at).toLocaleDateString("fr-FR", { dateStyle: "long" })}
              </p>
            )}
            <div className="md:col-span-2">
              <Button type="submit" size="lg" disabled={isSubmitting || (!isDirty && !!q.data)}>
                {isSubmitting ? "Enregistrement…" : "Enregistrer le profil entrepreneurial"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
