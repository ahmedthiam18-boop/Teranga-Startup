import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { AuthCard, Field, FormError, Loading, inputCls } from "@/components/teranga/AuthUi";
import { supabase } from "@/integrations/supabase/client";
import { authErrorFr, resetSchema } from "@/lib/profiles";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nouveau mot de passe — TERANGA STARTUP" },
      { name: "description", content: "Choisissez un nouveau mot de passe pour votre compte." },
      { property: "og:title", content: "Nouveau mot de passe — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Choisissez un nouveau mot de passe pour votre compte.",
      },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  const navigate = useNavigate();
  const { session, loading } = useAuth();
  const [err, setErr] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof resetSchema>>({ resolver: zodResolver(resetSchema) });
  const onSubmit = handleSubmit(async (d) => {
    setErr(null);
    const { error } = await supabase.auth.updateUser({ password: d.password });
    if (error) return setErr(authErrorFr(error.message));
    toast.success("Mot de passe mis à jour.");
    navigate({ to: "/dashboard", replace: true });
  });
  return (
    <>
      <PageHeader eyebrow="Compte" title="Nouveau mot de passe" />
      <section className="container-page py-12">
        <AuthCard>
          {loading ? (
            <Loading />
          ) : !session ? (
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Ce lien est invalide ou a expiré.</p>
              <Button asChild className="mt-4">
                <Link to="/mot-de-passe-oublie">Demander un nouveau lien</Link>
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="space-y-4">
              <FormError message={err} />
              <Field
                label="Nouveau mot de passe"
                hint="8 caractères minimum"
                error={errors.password?.message}
              >
                <input
                  type="password"
                  autoComplete="new-password"
                  className={inputCls}
                  {...register("password")}
                />
              </Field>
              <Field label="Confirmer" error={errors.confirm?.message}>
                <input
                  type="password"
                  autoComplete="new-password"
                  className={inputCls}
                  {...register("confirm")}
                />
              </Field>
              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Enregistrement…" : "Enregistrer"}
              </Button>
            </form>
          )}
        </AuthCard>
      </section>
    </>
  );
}
