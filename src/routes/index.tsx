import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Banknote,
  GraduationCap,
  Network,
  Handshake,
  UserRound,
  ClipboardCheck,
  Target,
  BadgeCheck,
  Send,
  Sprout,
  Landmark,
  Building2,
  Users,
  FileText,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/teranga/SearchBar";
import { OpportunityCard } from "@/components/teranga/OpportunityCard";
import { StartupCard } from "@/components/teranga/StartupCard";
import { DemoDataBadge } from "@/components/teranga/DemoDataBadge";
import { opportunities, startups, resources } from "@/lib/demo-data";
import hero from "@/assets/hero-entrepreneurs.jpg";
import { courseOne } from "@/lib/academy-one";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TERANGA STARTUP — Votre projet mérite les bonnes connexions" },
      {
        name: "description",
        content:
          "Trouvez opportunités, financements, formations et partenaires adaptés à votre projet au Sénégal.",
      },
      {
        property: "og:title",
        content: "TERANGA STARTUP — Votre projet mérite les bonnes connexions",
      },
      {
        property: "og:description",
        content:
          "Informer. Former. Orienter. Connecter. La plateforme de l'écosystème entrepreneurial sénégalais.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const pillars = [
  {
    icon: Banknote,
    title: "Opportunités",
    text: "Financements, appels à projets et concours triés selon votre profil.",
    tone: "bg-secondary text-primary",
  },
  {
    icon: GraduationCap,
    title: "Formations",
    text: "La Teranga Academy : des parcours courts et concrets pour progresser.",
    tone: "bg-gold-soft text-gold-foreground",
  },
  {
    icon: Network,
    title: "Écosystème",
    text: "Incubateurs, structures publiques, investisseurs : tout l'écosystème réuni.",
    tone: "bg-accent text-accent-foreground",
  },
  {
    icon: Handshake,
    title: "Connexions",
    text: "Rencontrez mentors, partenaires et investisseurs pertinents.",
    tone: "bg-sunset-soft text-sunset",
  },
];

const steps = [
  {
    icon: UserRound,
    title: "Créer son profil",
    text: "Présentez votre projet en quelques minutes.",
  },
  { icon: ClipboardCheck, title: "Diagnostic", text: "Évaluez la maturité de votre projet." },
  { icon: Target, title: "Opportunités", text: "Recevez des suggestions ciblées." },
  { icon: BadgeCheck, title: "Éligibilité", text: "Vérifiez les critères avant de postuler." },
  { icon: Send, title: "Candidature", text: "Préparez et suivez vos dossiers." },
];

const actorTypes = [
  { icon: Sprout, name: "Incubateurs & accélérateurs" },
  { icon: Landmark, name: "Investisseurs & fonds" },
  { icon: Building2, name: "Structures publiques" },
  { icon: Users, name: "Mentors & experts" },
];

function SectionTitle({
  eyebrow,
  title,
  to,
  cta,
}: {
  eyebrow: string;
  title: string;
  to?: string;
  cta?: string;
}) {
  return (
    <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-sunset">{eyebrow}</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-semibold text-primary-deep md:text-4xl">
          {title}
        </h2>
      </div>
      {to && (
        <Link
          to={to}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:gap-2.5 transition-all"
        >
          {cta} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function Index() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-hero text-primary-foreground">
        <div className="pattern-teranga absolute inset-0 opacity-25" />
        <div className="container-page relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-gold" /> Informer. Former. Orienter. Connecter.
            </span>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
              Votre projet mérite <span className="text-gradient-gold">les bonnes connexions.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-primary-foreground/80">
              Trouvez les opportunités, les financements, les formations et les partenaires qui
              correspondent réellement à votre projet.
            </p>
            <SearchBar className="mt-8 max-w-xl" />
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="gold" size="lg">
                <Link to="/opportunites">
                  Trouver une opportunité <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="glass" size="lg">
                <Link to="/inscription">Créer mon profil</Link>
              </Button>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rotate-3 rounded-[2.5rem] bg-gold/30" />
            <img
              src={hero}
              alt="Jeunes entrepreneurs sénégalais travaillant ensemble"
              width={1280}
              height={1024}
              className="relative aspect-[5/4] w-full rounded-[2rem] object-cover shadow-elegant"
            />
            <div className="absolute -bottom-6 left-4 rounded-2xl bg-card p-4 text-card-foreground shadow-elegant sm:left-[-1.5rem]">
              <p className="text-xs text-muted-foreground">Diagnostic de projet</p>
              <p className="font-display text-lg font-semibold text-primary-deep">
                5 étapes vers la bonne opportunité
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-page pt-16">
        <p className="text-sm font-semibold uppercase tracking-widest text-sunset">Catégories</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {["Financement", "Appel à projets", "Accompagnement", "Formation", "Concours"].map(
            (c) => (
              <Link
                key={c}
                to="/opportunites"
                search={{ q: c }}
                className="rounded-full border bg-card px-5 py-2.5 text-sm font-semibold shadow-soft transition hover:border-primary hover:text-primary"
              >
                {c}
              </Link>
            ),
          )}
        </div>
      </section>

      {/* PILLARS */}
      <section className="container-page py-20 md:py-28">
        <SectionTitle
          eyebrow="Une plateforme, quatre missions"
          title="Tout ce dont un entrepreneur sénégalais a besoin, au même endroit."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => (
            <div
              key={p.title}
              className="rounded-3xl border bg-card p-7 shadow-soft transition hover:-translate-y-1 hover:shadow-elegant"
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${p.tone}`}>
                <p.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-xl font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* JOURNEY */}
      <section className="bg-sand py-20 md:py-28">
        <div className="container-page">
          <SectionTitle
            eyebrow="Votre parcours"
            title="De l'idée à la candidature, on vous guide pas à pas."
          />
          <ol className="grid gap-4 md:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title} className="relative rounded-3xl bg-card p-6 shadow-soft">
                <span className="font-display text-4xl font-bold text-gold">0{i + 1}</span>
                <s.icon className="absolute right-6 top-7 h-6 w-6 text-primary" />
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Button asChild size="lg">
              <Link to="/diagnostic">
                Commencer mon diagnostic <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* OPPORTUNITIES */}
      <section className="container-page py-20 md:py-28">
        <SectionTitle
          eyebrow="Aperçu"
          title="Opportunités du moment"
          to="/opportunites"
          cta="Toutes les opportunités"
        />
        <p className="-mt-6 mb-8 text-sm text-muted-foreground">
          Les exemples ci-dessous sont fictifs et servent uniquement à illustrer le fonctionnement
          de la plateforme.
        </p>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {opportunities.slice(0, 3).map((o) => (
            <OpportunityCard key={o.id} opportunity={o} />
          ))}
        </div>
      </section>

      {/* STARTUPS */}
      <section className="container-page pb-20 md:pb-28">
        <SectionTitle
          eyebrow="Annuaire"
          title="Des startups qui construisent le Sénégal de demain"
          to="/startups"
          cta="Découvrir l'annuaire"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {startups.map((s) => (
            <StartupCard key={s.id} startup={s} />
          ))}
        </div>
      </section>

      {/* ACADEMY + RESOURCES */}
      <section className="container-page grid gap-6 pb-20 md:pb-28 lg:grid-cols-[1.4fr_1fr]">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary-deep p-8 text-primary-foreground md:p-10">
          <div className="pattern-teranga absolute inset-0 opacity-20" />
          <div className="relative">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold uppercase tracking-widest text-gold">
                Teranga Academy
              </p>
              <span className="text-xs text-gold">Formation 01 disponible</span>
            </div>
            <h2 className="mt-3 text-3xl font-semibold">Apprenez à votre rythme</h2>
            <div className="mt-8 space-y-3">
              <div className="border-b border-primary-foreground/20 pb-5">
                <h3 className="text-xl font-semibold">{courseOne.title}</h3>
                <p className="mt-2 text-sm text-primary-foreground/80">
                  5 modules · 6 à 8 heures indicatives · Exercices et quiz
                </p>
                <Button asChild variant="gold" className="mt-4 h-auto min-h-10 whitespace-normal">
                  <Link to="/formations/de-lidee-au-projet-entrepreneurial">
                    Découvrir la formation 1 <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>
            <Button asChild variant="gold" className="mt-8">
              <Link to="/formations">Explorer l'Academy</Link>
            </Button>
          </div>
        </div>
        <div className="rounded-[2rem] border bg-card p-8 shadow-soft md:p-10">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold uppercase tracking-widest text-sunset">
              Ressources
            </p>
            <DemoDataBadge />
          </div>
          <h2 className="mt-3 text-3xl font-semibold text-primary-deep">Boîte à outils</h2>
          <ul className="mt-6 divide-y">
            {resources.map((r) => (
              <li key={r.id} className="flex items-center gap-3 py-3.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-foreground">
                  <FileText className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{r.title}</p>
                  <p className="text-xs text-muted-foreground">{r.kind}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link
            to="/ressources"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
          >
            Toutes les ressources <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ACTORS */}
      <section className="container-page pb-20 md:pb-28">
        <SectionTitle
          eyebrow="Écosystème"
          title="Les acteurs qui font avancer l'entrepreneuriat"
          to="/ecosysteme"
          cta="Cartographie de l'écosystème"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {actorTypes.map((a) => (
            <div
              key={a.name}
              className="flex items-center gap-4 rounded-3xl border bg-card p-6 shadow-soft"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                <a.icon className="h-6 w-6" />
              </span>
              <p className="font-semibold">{a.name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-page">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-gold px-8 py-14 text-center md:py-20">
          <div className="pattern-teranga absolute inset-0 opacity-40" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-3xl font-semibold text-gold-foreground md:text-5xl">
              Prêt à connecter votre projet ?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-gold-foreground/80">
              Créez votre profil gratuitement et commencez votre diagnostic.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link to="/inscription">Créer mon profil</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/a-propos">En savoir plus</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
