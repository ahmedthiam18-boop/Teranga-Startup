import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { AuthCard, Field, FormError, inputCls } from "@/components/teranga/AuthUi";
import { supabase } from "@/integrations/supabase/client";
import { authErrorFr, forgotSchema } from "@/lib/profiles";

export const Route = createFileRoute("/mot-de-passe-oublie")({
  head: () => ({
    meta: [
      { title: "Mot de passe oublié — TERANGA STARTUP" },
      { name: "description", content: "Recevez un lien pour réinitialiser votre mot de passe." },
      { property: "og:title", content: "Mot de passe oublié — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Recevez un lien pour réinitialiser votre mot de passe.",
      },
    ],
  }),
  component: ForgotPage,
});

function ForgotPage() {
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof forgotSchema>>({ resolver: zodResolver(forgotSchema) });
  const onSubmit = handleSubmit(async (d) => {
    setErr(null);
    const { error } = await supabase.auth.resetPasswordForEmail(d.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return setErr(authErrorFr(error.message));
    setSent(true);
  });
  return (
    <>
      <PageHeader
        eyebrow="Compte"
        title="Mot de passe oublié"
        description="Indiquez votre email, nous vous envoyons un lien de réinitialisation."
      />
      <section className="container-page py-12">
        <AuthCard>
          {sent ? (
            <div role="status" className="text-center">
              <h2 className="text-xl font-semibold">Email envoyé</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Si un compte existe pour cette adresse, vous recevrez un lien dans quelques minutes.
              </p>
              <Button asChild variant="outline" className="mt-6">
                <Link to="/connexion">Retour à la connexion</Link>
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="space-y-4">
              <FormError message={err} />
              <Field label="Email" error={errors.email?.message}>
                <input
                  type="email"
                  autoComplete="email"
                  className={inputCls}
                  {...register("email")}
                />
              </Field>
              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Envoi…" : "Envoyer le lien"}
              </Button>
              <p className="text-center text-sm">
                <Link to="/connexion" className="text-primary hover:underline">
                  Retour à la connexion
                </Link>
              </p>
            </form>
          )}
        </AuthCard>
      </section>
    </>
  );
}
