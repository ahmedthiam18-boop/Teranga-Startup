import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { AuthCard, Field, FormError, inputCls } from "@/components/teranga/AuthUi";
import { supabase } from "@/integrations/supabase/client";
import { authErrorFr, signInSchema } from "@/lib/profiles";
import { useAuth } from "@/lib/auth";

const safePath = (p?: string) => (p && p.startsWith("/") && !p.startsWith("//") ? p : "/dashboard");

export const Route = createFileRoute("/connexion")({
  validateSearch: z.object({ redirect: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Se connecter — TERANGA STARTUP" },
      { name: "description", content: "Connectez-vous à votre espace TERANGA STARTUP." },
      { property: "og:title", content: "Se connecter — TERANGA STARTUP" },
      { property: "og:description", content: "Connectez-vous à votre espace TERANGA STARTUP." },
    ],
  }),
  component: ConnexionPage,
});

function ConnexionPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { session } = useAuth();
  const [err, setErr] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof signInSchema>>({ resolver: zodResolver(signInSchema) });

  useEffect(() => {
    if (session) navigate({ to: safePath(redirect), replace: true });
  }, [session, redirect, navigate]);

  const onSubmit = handleSubmit(async (d) => {
    setErr(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: d.email,
      password: d.password,
    });
    if (error) return setErr(authErrorFr(error.message));
    navigate({ to: safePath(redirect), replace: true });
  });

  return (
    <>
      <PageHeader
        eyebrow="Compte"
        title="Se connecter"
        description="Votre projet mérite les bonnes connexions."
      />
      <section className="container-page py-12">
        <AuthCard>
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
            <Field label="Mot de passe" error={errors.password?.message}>
              <input
                type="password"
                autoComplete="current-password"
                className={inputCls}
                {...register("password")}
              />
            </Field>
            <div className="text-right text-sm">
              <Link to="/mot-de-passe-oublie" className="font-medium text-primary hover:underline">
                Mot de passe oublié ?
              </Link>
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Connexion…" : "Se connecter"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Pas encore de compte ?{" "}
              <Link to="/inscription" className="font-semibold text-primary hover:underline">
                Créer un compte
              </Link>
            </p>
          </form>
        </AuthCard>
      </section>
    </>
  );
}
