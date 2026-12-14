import { LegalNotice } from "@/components/teranga/LegalNotice";
import { useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { TrialPanel } from "@/components/teranga/commercial/TrialPanel";
import { getPublicOffers, submitCommercialRequest } from "@/lib/commercial/functions";
import { useAuth } from "@/lib/auth";
import {
  audiences,
  DISCLAIMER,
  priceLabel,
  requestSchema,
  type CommercialViewer,
  type Offer,
} from "@/lib/commercial/model";
export const Route = createFileRoute("/nos-offres")({
  head: () => ({
    meta: [
      { title: "Nos offres — TERANGA STARTUP" },
      {
        name: "description",
        content:
          "Accès entrepreneur gratuit et offres professionnelles indicatives, sur démonstration ou devis.",
      },
      { property: "og:title", content: "Nos offres — TERANGA STARTUP" },
      {
        property: "og:description",
        content:
          "Gratuit pour les entrepreneurs. Offres professionnelles à confirmer avant engagement.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: OffersError,
  notFoundComponent: () => <p className="container-page py-16">Offre introuvable.</p>,
  component: OffersPage,
});

const INTRO: Record<CommercialViewer, { eyebrow: string; title: string; text: string }> = {
  anonymous: {
    eyebrow: "Visibilité · Ouvert à tous",
    title: "Découvrez les offres adaptées à votre profil",
    text: "Seules les offres Visibilité sont présentées ici. Connectez-vous ou créez un compte pour découvrir les offres réservées à votre profil (structures d’accompagnement, investisseurs, institutions). Pour les entrepreneurs, l’essentiel reste gratuit.",
  },
  entrepreneur: {
    eyebrow: "Entrepreneur · Gratuit",
    title: "Votre projet, sans abonnement obligatoire",
    text: "Le compte et les fonctionnalités essentielles restent gratuits, sans paywall ni limitation. Les offres Visibilité ci-dessous sont facultatives.",
  },
  startup: {
    eyebrow: "Startup · Gratuit",
    title: "Votre projet, sans abonnement obligatoire",
    text: "Le compte et les fonctionnalités essentielles restent gratuits, sans paywall ni limitation. Les offres Visibilité ci-dessous sont facultatives.",
  },
  partner: {
    eyebrow: "Partenaire · Structures d’accompagnement",
    title: "Offres pour les structures d’accompagnement",
    text: "Vous voyez les offres Structures et Visibilité correspondant à votre profil.",
  },
  investor: {
    eyebrow: "Investisseur",
    title: "Offres pour les investisseurs",
    text: "Vous voyez les offres Investisseurs et Visibilité correspondant à votre profil.",
  },
  institution: {
    eyebrow: "Institution",
    title: "Offres pour les institutions",
    text: "Vous voyez les offres Institutions et Visibilité correspondant à votre profil.",
  },
  admin: {
    eyebrow: "Administration",
    title: "Toutes les catégories",
    text: "En tant qu’administrateur, vous voyez toutes les catégories d’offres.",
  },
};

function ViewerIntro({ viewer }: { viewer: CommercialViewer }) {
  const intro = INTRO[viewer];
  return (
    <section className="container-page grid gap-6 border-b py-10 md:grid-cols-[1fr_auto] md:items-center">
      <div className="min-w-0">
        <p className="font-semibold text-primary">{intro.eyebrow}</p>
        <h2 className="mt-2 text-2xl">{intro.title}</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">{intro.text}</p>
      </div>
      {viewer === "anonymous" && (
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/inscription">Créer un compte gratuit</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/connexion" search={{}}>
              Se connecter
            </Link>
          </Button>
        </div>
      )}
    </section>
  );
}

function OffersError() {
  const router = useRouter();
  return (
    <section className="container-page space-y-4 py-16">
      <h1 className="text-3xl">Nos offres</h1>
      <p role="alert">Les offres sont temporairement indisponibles.</p>
      <Button onClick={() => void router.invalidate()}>Réessayer</Button>
    </section>
  );
}

function OffersPage() {
  const { session, loading } = useAuth();
  const uid = session?.user.id ?? null;
  const fetchOffers = useServerFn(getPublicOffers);
  // Identity-scoped: the server decides the visible audiences from the real profile.
  const query = useQuery({
    queryKey: ["commercial", "public", uid ?? "anonymous"],
    queryFn: () => fetchOffers(),
    enabled: !loading,
  });
  const [selected, setSelected] = useState<{
    offer: Offer;
    kind: "devis" | "demonstration";
  } | null>(null);
  if (query.isError) return <OffersError />;
  if (!query.data)
    return (
      <section className="container-page flex justify-center py-16">
        <Loader2 className="size-6 animate-spin text-primary" aria-label="Chargement des offres" />
      </section>
    );
  const { offers, viewer } = query.data;
  return (
    <>
      <section className="border-b bg-secondary">
        <div className="container-page py-12 md:py-16">
          <p className="text-sm font-semibold text-primary">TERANGA STARTUP</p>
          <h1 className="mt-3 text-4xl font-semibold text-primary-deep">Nos offres</h1>
          <p className="mt-4 max-w-2xl text-lg">
            L’essentiel reste gratuit pour les entrepreneurs. Des offres professionnelles
            distinctes, à confirmer avant engagement.
          </p>
        </div>
      </section>
      <ViewerIntro viewer={viewer} />
      <section className="container-page py-10">
        <p className="border-l-4 border-gold bg-gold-soft p-4 text-sm text-gold-foreground">
          {DISCLAIMER}. Le périmètre et la disponibilité des prestations proposées sont à confirmer
          avant engagement. Aucun paiement en ligne ni activation automatique.
        </p>
        {audiences.map((audience) => {
          const rows = offers.filter((o) => o.audience === audience);
          return rows.length ? (
            <section key={audience} className="mt-10">
              <h2 className="text-2xl font-semibold text-primary-deep">{audience}</h2>
              <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {rows.map((offer) => (
                  <article
                    key={offer.key}
                    className="flex min-w-0 flex-col rounded-lg border bg-card p-6"
                  >
                    <h3 className="break-words text-xl font-semibold">{offer.name}</h3>
                    <p className="mt-4 text-lg font-semibold text-primary">{priceLabel(offer)}</p>
                    <p className="mt-3 text-sm text-muted-foreground">{offer.description}</p>
                    <ul className="my-5 space-y-3 text-sm">
                      {offer.features.map((f, i) => (
                        <li key={i} className="flex gap-2">
                          <Check
                            className="mt-0.5 size-4 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto flex flex-wrap gap-2">
                      <Button onClick={() => setSelected({ offer, kind: offer.cta })}>
                        {offer.cta === "devis" ? "Demander un devis" : "Demander une démonstration"}
                      </Button>
                      {offer.cta !== "devis" && (
                        <Button
                          variant="outline"
                          onClick={() => setSelected({ offer, kind: "devis" })}
                        >
                          Devis
                        </Button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null;
        })}
        <TrialPanel offers={offers} />
        {offers.length === 0 && <p className="py-10">Aucune offre disponible actuellement.</p>}
        <p className="mt-10 text-sm text-muted-foreground">
          Les offres professionnelles n’autorisent pas la vente de données personnelles. Les profils
          privés nécessitent un consentement explicite ; les contenus sponsorisés doivent être
          identifiés.
        </p>
      </section>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selected?.kind === "devis" ? "Demande de devis" : "Demande de démonstration"}
            </DialogTitle>
            <DialogDescription>
              {selected?.offer.name} · Sans paiement ni engagement automatique.
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <CommercialRequestForm
              key={`${selected.offer.key}-${selected.kind}`}
              selection={selected}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function CommercialRequestForm({
  selection,
}: {
  selection: { offer: Offer; kind: "devis" | "demonstration" };
}) {
  const send = useServerFn(submitCommercialRequest);
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || saved) return;
    const fields = new FormData(event.currentTarget);
    const parsed = requestSchema.safeParse({
      offer_key: selection.offer.key,
      kind: selection.kind,
      organization: fields.get("organization"),
      contact_name: fields.get("contact_name"),
      email: fields.get("email"),
      message: fields.get("message"),
      consent: fields.get("consent") === "on",
      website: fields.get("website"),
    });
    if (!parsed.success) {
      setErrors(["Vérifiez les champs obligatoires, l’adresse email et votre consentement."]);
      return;
    }
    sending.current = true;
    setBusy(true);
    setErrors([]);
    try {
      await send({ data: parsed.data });
      setSaved(true);
    } catch (error) {
      setErrors([
        error instanceof Error ? error.message : "La demande n’a pas pu être enregistrée.",
      ]);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  if (saved)
    return (
      <p role="status" className="py-6 text-primary">
        Votre demande a été enregistrée. Elle sera examinée manuellement ; aucun abonnement n’a été
        activé.
      </p>
    );
  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block space-y-1 text-sm">
        Organisation *
        <Input
          name="organization"
          required
          minLength={2}
          maxLength={200}
          autoComplete="organization"
        />
      </label>
      <label className="block space-y-1 text-sm">
        Nom du contact *
        <Input name="contact_name" required minLength={2} maxLength={120} autoComplete="name" />
      </label>
      <label className="block space-y-1 text-sm">
        Email *<Input name="email" required type="email" maxLength={254} autoComplete="email" />
      </label>
      <label className="block space-y-1 text-sm">
        Votre demande
        <Textarea name="message" maxLength={2000} rows={3} />
      </label>
      <input
        name="website"
        defaultValue=""
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
      <label className="flex items-start gap-2 text-sm">
        <input name="consent" type="checkbox" required className="mt-1" />
        J’accepte que ces informations soient utilisées uniquement pour traiter cette demande
        commerciale.
      </label>
      <LegalNotice docs={["privacy", "cgv"]} />
      {errors.map((e) => (
        <p key={e} role="alert" className="text-sm text-destructive">
          {e}
        </p>
      ))}
      <Button type="submit" disabled={busy}>
        {busy && <Loader2 className="animate-spin" />}
        {busy ? "Enregistrement…" : "Envoyer la demande"}
      </Button>
    </form>
  );
}
