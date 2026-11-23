import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Compass, Network, Newspaper, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import entrepreneurs from "@/assets/hero-entrepreneurs.jpg";

const DESC =
  "TERANGA STARTUP informe, forme, oriente et connecte les entrepreneurs à l’écosystème entrepreneurial sénégalais.";

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [
      { title: "À propos — TERANGA STARTUP" },
      { name: "description", content: DESC },
      { property: "og:title", content: "À propos — TERANGA STARTUP" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AProposPage,
});

const PILLARS = [
  {
    title: "Informer",
    icon: Newspaper,
    tone: "bg-secondary text-primary",
    text: "Rendre les informations et les opportunités plus faciles à repérer, avec des sources pour approfondir.",
  },
  {
    title: "Former",
    icon: BookOpen,
    tone: "bg-gold-soft text-gold-foreground",
    text: "Proposer des parcours concrets pour construire son projet et développer ses compétences.",
  },
  {
    title: "Orienter",
    icon: Compass,
    tone: "bg-sunset-soft text-sunset",
    text: "Aider chacun à situer son projet, clarifier ses besoins et choisir ses prochaines étapes.",
  },
  {
    title: "Connecter",
    icon: Network,
    tone: "bg-accent text-accent-foreground",
    text: "Faciliter le repérage des structures de l’écosystème et des interlocuteurs utiles.",
  },
] as const;

const FEATURES = [
  {
    title: "Opportunités et financements",
    text: "Consulter les fiches publiées et leurs critères. Les favoris et candidatures nécessitent un compte ; aucune obtention de financement n’est garantie.",
    to: "/opportunites",
    action: "Explorer les opportunités",
  },
  {
    title: "TERANGA ACADEMY",
    text: "Lire les formations, travailler les exercices et répondre aux quiz. Un compte permet de conserver les leçons terminées ; cela ne constitue pas une certification.",
    to: "/formations",
    action: "Découvrir les formations",
  },
  {
    title: "Diagnostic entrepreneurial",
    text: "Avec un compte, faire le point sur ses besoins grâce à un diagnostic privé. C’est un outil d’orientation, pas une décision d’éligibilité.",
    to: "/diagnostic",
    action: "Faire le point sur mon projet",
  },
  {
    title: "Ressources",
    text: "Retrouver les parcours internes et les sources répertoriées par thème. Les emplacements « À compléter » ne sont pas des ressources disponibles.",
    to: "/ressources",
    action: "Consulter les ressources",
  },
  {
    title: "Annuaire de l’écosystème",
    text: "Consulter les structures vérifiées et publiées, lorsqu’elles sont présentes. L’annuaire facilite le repérage, sans promettre une mise en relation effective.",
    to: "/ecosysteme",
    action: "Explorer l’annuaire",
  },
  {
    title: "Actualités",
    text: "Lire les articles publiés et leurs sources, lorsqu’ils sont disponibles. Les contenus en préparation ne sont pas accessibles au public.",
    to: "/actualites",
    action: "Lire les actualités",
  },
] as const;

function AProposPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-primary-deep text-primary-foreground">
        <img
          src={entrepreneurs}
          alt=""
          width={1280}
          height={1024}
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-primary-deep/85" />
        <div className="container-page py-12 md:py-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">À propos</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-normal sm:text-5xl">
            TERANGA STARTUP
          </h1>
          <p className="mt-4 max-w-2xl text-2xl font-display text-gold">
            Votre projet mérite les bonnes connexions.
          </p>
          <p className="mt-5 max-w-2xl leading-relaxed text-primary-foreground/90">
            Un point de repère pour entreprendre au Sénégal : comprendre les possibilités, apprendre
            à son rythme et trouver les ressources utiles pour avancer.
          </p>
          <p className="mt-8 text-xs text-primary-foreground/80">
            Visuel d’illustration — ne représente pas l’équipe TERANGA STARTUP.
          </p>
        </div>
      </section>

      <section className="container-page py-12 md:py-16" aria-labelledby="mission-title">
        <p className="text-sm font-semibold uppercase tracking-widest text-sunset">Notre mission</p>
        <h2
          id="mission-title"
          className="mt-3 text-3xl font-semibold tracking-normal text-primary-deep"
        >
          Informer. Former. Orienter. Connecter.
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
          Une idée peut naître partout. L’accès à la bonne information et au bon interlocuteur ne
          devrait pas être un obstacle pour la faire grandir. TERANGA STARTUP rassemble des repères
          pour aider les entrepreneurs sénégalais à avancer avec plus de clarté.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => (
            <article key={pillar.title} className="rounded-lg border bg-card p-6">
              <span className={`inline-flex rounded-lg p-3 ${pillar.tone}`}>
                <pillar.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-semibold tracking-normal text-primary-deep">
                {pillar.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pillar.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y bg-secondary">
        <div className="container-page grid gap-10 py-12 md:grid-cols-2 md:gap-16 md:py-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">
              Notre vision
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-primary-deep">
              Un écosystème plus lisible, des possibilités plus accessibles.
            </h2>
            <p className="mt-4 leading-relaxed text-secondary-foreground">
              Notre ambition est de faciliter l’accès aux opportunités, aux informations sur les
              financements, aux formations, aux ressources et aux connexions utiles. La plateforme
              aide à s’orienter ; elle ne remplace ni les organismes concernés ni leurs décisions.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-normal text-primary-deep">
              À qui s’adresse la plateforme ?
            </h2>
            <dl className="mt-5 space-y-5">
              <div>
                <dt className="font-semibold">Porteurs de projets</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Pour transformer une idée en étapes concrètes et identifier les premiers besoins.
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Entrepreneurs</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Pour renforcer leurs compétences, préparer leurs démarches et explorer des
                  opportunités.
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Acteurs de l’écosystème</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Pour mieux comprendre les ressources proposées et soumettre une structure à
                  vérification, sans publication directe.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="container-page py-12 md:py-16" aria-labelledby="available-title">
        <p className="text-sm font-semibold uppercase tracking-widest text-sunset">
          Sur la plateforme
        </p>
        <h2
          id="available-title"
          className="mt-3 text-3xl font-semibold tracking-normal text-primary-deep"
        >
          Ce que vous pouvez déjà explorer
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
          Ces espaces sont disponibles. Leur contenu dépend des éléments effectivement publiés ; une
          rubrique peut être vide. Les exemples de démonstration restent identifiés comme tels.
        </p>
        <div className="mt-8 grid gap-x-12 md:grid-cols-2">
          {FEATURES.map((feature) => (
            <article key={feature.title} className="flex flex-col items-start border-t py-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Disponible
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-normal">{feature.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {feature.text}
              </p>
              <Button
                asChild
                variant="link"
                className="mt-3 h-auto max-w-full whitespace-normal px-0 text-left"
              >
                <Link to={feature.to}>
                  {feature.action}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </article>
          ))}
        </div>
        <div className="mt-6 border-l-4 border-gold bg-gold-soft p-5 text-gold-foreground">
          <h3 className="text-xl font-semibold tracking-normal">En préparation ou à compléter</h3>
          <p className="mt-2 text-sm leading-relaxed">
            Certaines ressources restent à sélectionner ou à vérifier. Les fiches et articles non
            publiés ne sont pas proposés comme disponibles. Les présentations de startups et
            l’espace investisseur comportent encore des démonstrations, pas un service de mise en
            relation opérationnel.
          </p>
        </div>
      </section>

      <section className="border-t bg-muted">
        <div className="container-page grid gap-8 py-12 md:grid-cols-[1.5fr_1fr] md:items-center">
          <div>
            <ShieldCheck className="size-7 text-primary" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-semibold tracking-normal text-primary-deep">
              Avancer avec clarté et confiance
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
              Notre approche : privilégier les sources identifiables, distinguer les contenus réels
              des exemples et indiquer les limites. Aucune promesse de financement, de résultat
              commercial ou de partenariat : vous gardez la main sur vos choix.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <p className="font-display text-xl">Votre prochaine étape commence ici.</p>
            <Button asChild variant="gold" size="lg" className="max-w-full whitespace-normal">
              <Link to="/inscription">
                Créer mon compte gratuit
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="link" className="h-auto max-w-full whitespace-normal px-0">
              <Link to="/formations">
                Commencer par une formation
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
