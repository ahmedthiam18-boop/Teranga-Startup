import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { AuthCard, Field, FormError, inputCls } from "@/components/teranga/AuthUi";
import { supabase } from "@/integrations/supabase/client";
import { authErrorFr, ROLES, signUpSchema, type SignUpInput } from "@/lib/profiles";
import { useAuth } from "@/lib/auth";
import { LEGAL_DOCS, cguAcceptance } from "@/lib/legal/config";

export const Route = createFileRoute("/inscription")({
  head: () => ({
    meta: [
      { title: "Créer un compte — TERANGA STARTUP" },
      {
        name: "description",
        content:
          "Créez votre compte entrepreneur, startup, investisseur ou partenaire sur TERANGA STARTUP.",
      },
      { property: "og:title", content: "Créer un compte — TERANGA STARTUP" },
      { property: "og:description", content: "Rejoignez l'écosystème entrepreneurial sénégalais." },
    ],
  }),
  component: InscriptionPage,
});

function InscriptionPage() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [err, setErr] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [acceptedCgu, setAcceptedCgu] = useState(false);
  const [cguError, setCguError] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { role: "entrepreneur", phone: "" },
  });

  useEffect(() => {
    if (session) navigate({ to: "/dashboard", replace: true });
  }, [session, navigate]);

  const onSubmit = handleSubmit(async (d) => {
    setErr(null);
    if (!acceptedCgu) return setCguError(true);
    const { data, error } = await supabase.auth.signUp({
      email: d.email,
      password: d.password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: d.fullName, phone: d.phone, role: d.role, ...cguAcceptance() },
      },
    });
    if (error) return setErr(authErrorFr(error.message));
    if (data.user && data.user.identities?.length === 0)
      return setErr("Un compte existe déjà avec cet email.");
    if (!data.session) setSentTo(d.email);
  });

  return (
    <>
      <PageHeader
        eyebrow="Compte"
        title="Créer un compte"
        description="Informer. Former. Orienter. Connecter."
      />
      <section className="container-page py-12">
        <AuthCard>
          {sentTo ? (
            <div className="text-center" role="status">
              <MailCheck className="mx-auto h-12 w-12 text-primary" />
              <h2 className="mt-4 text-2xl font-semibold">Vérifiez votre email</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Un lien de confirmation a été envoyé à <strong>{sentTo}</strong>. Cliquez dessus
                pour activer votre compte, puis connectez-vous.
              </p>
              <Button asChild className="mt-6">
                <Link to="/connexion">Aller à la connexion</Link>
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="grid gap-4">
              <FormError message={err} />
              <Field label="Je suis" error={errors.role?.message}>
                <select className={inputCls} {...register("role")}>
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Nom complet" error={errors.fullName?.message}>
                <input autoComplete="name" className={inputCls} {...register("fullName")} />
              </Field>
              <Field label="Email" error={errors.email?.message}>
                <input
                  type="email"
                  autoComplete="email"
                  className={inputCls}
                  {...register("email")}
                />
              </Field>
              <Field label="Téléphone (facultatif)" error={errors.phone?.message}>
                <input
                  autoComplete="tel"
                  placeholder="+221 77 123 45 67"
                  className={inputCls}
                  {...register("phone")}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Mot de passe"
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
              </div>
              <div>
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={acceptedCgu}
                    aria-invalid={cguError}
                    aria-describedby={cguError ? "cgu-error" : undefined}
                    onChange={(e) => {
                      setAcceptedCgu(e.target.checked);
                      if (e.target.checked) setCguError(false);
                    }}
                  />
                  <span>
                    J’accepte les{" "}
                    <Link
                      to={LEGAL_DOCS.cgu.path}
                      target="_blank"
                      className="font-semibold text-primary underline"
                    >
                      conditions générales d’utilisation
                    </Link>
                    .
                  </span>
                </label>
                {cguError && (
                  <p id="cgu-error" role="alert" className="mt-1 text-sm text-destructive">
                    Cochez la case pour accepter les conditions générales d’utilisation.
                  </p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  Vos données sont traitées comme décrit dans la{" "}
                  <Link
                    to={LEGAL_DOCS.privacy.path}
                    target="_blank"
                    className="font-medium text-primary underline"
                  >
                    politique de confidentialité
                  </Link>
                  .
                </p>
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Création…" : "Créer mon compte"}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Déjà inscrit ?{" "}
                <Link to="/connexion" className="font-semibold text-primary hover:underline">
                  Se connecter
                </Link>
              </p>
            </form>
          )}
        </AuthCard>
      </section>
    </>
  );
}
