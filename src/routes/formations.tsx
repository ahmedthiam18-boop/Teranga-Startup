import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LegalNotice } from "@/components/teranga/LegalNotice";
import { AcademyCover } from "@/components/teranga/AcademyCover";
import { courseOne } from "@/lib/academy-one";
import { courseTwo } from "@/lib/academy";
import { courseThree } from "@/lib/academy-three";
import { courseFour } from "@/lib/academy-four";
import { courseFive } from "@/lib/academy-five";
import { courseSix } from "@/lib/academy-six";
import { courseSeven } from "@/lib/academy-seven";
import { courseEight } from "@/lib/academy-eight";
import { courseNine } from "@/lib/academy-nine";
import { courseTen } from "@/lib/academy-ten";
import entrepreneurs from "@/assets/hero-entrepreneurs.jpg";
import formalization from "@/assets/business-formalization-senegal.jpg";
import marketStudy from "@/assets/market-study-entrepreneur.jpg";
import businessPlan from "@/assets/business-plan-financial-forecast.jpg";
import funding from "@/assets/funding-application-senegal.jpg";
import digitalMarketing from "@/assets/digital-marketing-social-senegal.jpg";
import salesNegotiation from "@/assets/sales-negotiation-customer-senegal.jpg";
import dailyOperations from "@/assets/daily-operations-management-senegal.jpg";
import teamManagement from "@/assets/team-recruitment-management-senegal.jpg";
import businessGrowth from "@/assets/business-growth-partnerships-senegal.jpg";

export const Route = createFileRoute("/formations")({
  head: () => ({
    meta: [
      { title: "Catalogue TERANGA ACADEMY — Formations entrepreneuriales" },
      {
        name: "description",
        content:
          "Des parcours courts et concrets pour structurer, financer et développer votre projet.",
      },
      { property: "og:title", content: "Catalogue TERANGA ACADEMY — Formations entrepreneuriales" },
      {
        property: "og:description",
        content:
          "Des parcours courts et concrets pour structurer, financer et développer votre projet.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FormationsPage,
});

function FormationsPage() {
  return (
    <>
      <header className="border-b bg-secondary">
        <div className="container-page py-10 md:py-14">
          <p className="font-semibold text-primary">Apprendre. Structurer. Entreprendre.</p>
          <h1 className="mt-3 text-4xl font-semibold md:text-5xl">TERANGA ACADEMY</h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Des parcours concrets pour construire votre projet au Sénégal, à votre rythme.
          </p>
          <LegalNotice
            docs={["cgu", "privacy"]}
            intro="Formations en libre accès, sans diplôme ni certification."
            className="mt-4"
          />
        </div>
      </header>
      <section className="container-page py-10">
        <div className="mb-6 flex items-center gap-3">
          <BookOpen className="text-primary" />
          <h2 className="text-2xl font-semibold">Votre parcours entrepreneurial</h2>
        </div>
        <div className="grid gap-8 border-b pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <img
            src={entrepreneurs}
            alt="Illustration d’entrepreneurs réunis autour d’un projet"
            className="aspect-[4/3] w-full rounded-lg object-cover"
          />
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary">
              FORMATION 01 · DÉBUTANT · DISPONIBLE
            </p>
            <h3 className="text-3xl font-semibold">{courseOne.title}</h3>
            <p className="text-muted-foreground">{courseOne.description}</p>
            <p className="text-sm">{courseOne.duration} · Aucun prérequis</p>
            <p className="text-sm">5 modules · 10 leçons · 5 exercices · Quiz final corrigé</p>
            <p className="text-sm text-muted-foreground">
              Non commencée dans cette visite · Progression temporaire dans la formation, sans
              sauvegarde sur votre compte.
            </p>
            <Button asChild className="h-auto min-h-10 whitespace-normal">
              <Link to="/formations/de-lidee-au-projet-entrepreneurial">
                Découvrir la formation 1<ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        <article className="mt-8 grid gap-8 border-b pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <AcademyCover
            src={formalization}
            alt="Entrepreneur sénégalais préparant son dossier de création avec un conseiller"
          />
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary">
              FORMATION 02 · DÉBUTANT · DISPONIBLE
            </p>
            <h3 className="text-3xl font-semibold">{courseTwo.title}</h3>
            <p className="text-muted-foreground">{courseTwo.description}</p>
            <p className="text-sm">6 modules · 12 leçons · Exercices et quiz corrigés</p>
            <p className="text-sm text-muted-foreground">
              À suivre après la formation 1 · Sources consultées le 9 novembre 2026
            </p>
            <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal">
              <Link to="/formations/creer-formaliser-entreprise-senegal">
                Consulter la formation 2<ArrowRight />
              </Link>
            </Button>
          </div>
        </article>
        <article className="mt-8 grid gap-8 border-b pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <AcademyCover
            src={marketStudy}
            alt="Entrepreneure sénégalaise analysant son marché, ses clients et la concurrence"
          />
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary">
              FORMATION 03 · INTERMÉDIAIRE · DISPONIBLE
            </p>
            <h3 className="text-3xl font-semibold">{courseThree.title}</h3>
            <p className="text-muted-foreground">{courseThree.description}</p>
            <p className="text-sm">6 modules · 12 leçons · 6 exercices · Quiz final corrigé</p>
            <p className="text-sm text-muted-foreground">
              Formation 1 recommandée · Étude personnelle et plan commercial sur 30 jours
            </p>
            <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal">
              <Link to="/formations/etude-de-marche-strategie-commerciale">
                Découvrir la formation 3<ArrowRight />
              </Link>
            </Button>
          </div>
        </article>
        <article className="mt-8 grid gap-8 border-b pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <AcademyCover
            src={businessPlan}
            alt="Entrepreneurs sénégalais construisant le business plan et le prévisionnel de leur petite entreprise"
          />
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary">
              FORMATION 04 · INTERMÉDIAIRE · DISPONIBLE
            </p>
            <h3 className="text-3xl font-semibold">{courseFour.title}</h3>
            <p className="text-muted-foreground">{courseFour.description}</p>
            <p className="text-sm">6 modules · 12 leçons · 6 exercices corrigés · Quiz final</p>
            <p className="text-sm text-muted-foreground">
              Formation 3 recommandée · Business plan personnel et plan de travail sur 30 jours
            </p>
            <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal">
              <Link to="/formations/business-plan-previsionnel-financier">
                Découvrir la formation 4<ArrowRight />
              </Link>
            </Button>
          </div>
        </article>
        <article className="mt-8 grid gap-8 border-b pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <AcademyCover
            src={funding}
            alt="Entrepreneure sénégalaise préparant un dossier de financement et ses preuves avec un conseiller"
          />
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary">
              FORMATION 05 · INTERMÉDIAIRE · DISPONIBLE
            </p>
            <h3 className="text-3xl font-semibold">{courseFive.title}</h3>
            <p className="text-muted-foreground">{courseFive.description}</p>
            <p className="text-sm">6 modules · 12 leçons · 6 exercices corrigés · Quiz final</p>
            <p className="text-sm text-muted-foreground">
              Business plan existant recommandé · Checklist du dossier et plan d’action sur 30 jours
            </p>
            <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal">
              <Link to="/formations/rechercher-financement-preparer-dossier">
                Découvrir la formation 5<ArrowRight />
              </Link>
            </Button>
          </div>
        </article>
        <article className="mt-8 grid gap-8 border-b pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <AcademyCover
            src={digitalMarketing}
            alt="Illustration pédagogique d’une entrepreneure sénégalaise filmant ses sacs en tissu avec un téléphone pour créer du contenu"
          />
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary">
              FORMATION 06 · DÉBUTANT–INTERMÉDIAIRE · DISPONIBLE
            </p>
            <h3 className="text-3xl font-semibold">{courseSix.title}</h3>
            <p className="text-muted-foreground">{courseSix.description}</p>
            <p className="text-sm">6 modules · 12 leçons · 6 exercices corrigés · Quiz final</p>
            <p className="text-sm text-muted-foreground">
              Formations 3–5 recommandées · Checklist digitale et plan d’action sur 30 jours
            </p>
            <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal">
              <Link to="/formations/marketing-digital-reseaux-sociaux">
                Découvrir la formation 6<ArrowRight />
              </Link>
            </Button>
          </div>
        </article>
        <article className="mt-8 grid gap-8 border-b pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <AcademyCover
            src={salesNegotiation}
            alt="Illustration pédagogique d’une artisane sénégalaise présentant ses paniers à un commerçant lors d’un échange de vente"
          />
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary">
              FORMATION 07 · INTERMÉDIAIRE · DISPONIBLE
            </p>
            <h3 className="text-3xl font-semibold">{courseSeven.title}</h3>
            <p className="text-muted-foreground">{courseSeven.description}</p>
            <p className="text-sm">6 modules · 12 leçons · 6 exercices corrigés · Quiz final</p>
            <p className="text-sm text-muted-foreground">
              Formations 3–6 recommandées · Checklist commerciale et plan d’action sur 30 jours
            </p>
            <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal">
              <Link to="/formations/developper-ventes-negocier-fideliser-clients">
                Découvrir la formation 7<ArrowRight />
              </Link>
            </Button>
          </div>
        </article>
        <article className="mt-8 grid gap-8 border-b pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <AcademyCover
            src={dailyOperations}
            alt="Illustration pédagogique d’une équipe sénégalaise organisant les tissus et le travail quotidien dans un atelier de couture"
          />
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary">
              FORMATION 08 · INTERMÉDIAIRE · DISPONIBLE
            </p>
            <h3 className="text-3xl font-semibold">{courseEight.title}</h3>
            <p className="text-muted-foreground">{courseEight.description}</p>
            <p className="text-sm">6 modules · 12 leçons · 6 exercices corrigés · Quiz final</p>
            <p className="text-sm text-muted-foreground">
              Parcours 1–7 recommandé · Checklist de gestion et plan d’action sur 30 jours
            </p>
            <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal">
              <Link to="/formations/gerer-entreprise-quotidien-organisation-pilotage">
                Découvrir la formation 8<ArrowRight />
              </Link>
            </Button>
          </div>
        </article>
        <article className="mt-8 grid gap-8 border-b pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <AcademyCover
            src={teamManagement}
            alt="Illustration pédagogique d’une petite équipe sénégalaise accueillant un collègue et transmettant un savoir-faire dans un atelier"
          />
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary">
              FORMATION 09 · INTERMÉDIAIRE · DISPONIBLE
            </p>
            <h3 className="text-3xl font-semibold">{courseNine.title}</h3>
            <p className="text-muted-foreground">{courseNine.description}</p>
            <p className="text-sm">6 modules · 12 leçons · 6 exercices corrigés · Quiz final</p>
            <p className="text-sm text-muted-foreground">
              Parcours 1–8 recommandé · Checklist d’équipe et plan d’action sur 30 jours
            </p>
            <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal">
              <Link to="/formations/recruter-manager-developper-equipe">
                Découvrir la formation 9<ArrowRight />
              </Link>
            </Button>
          </div>
        </article>
        <article className="mt-8 grid gap-8 border-b pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <AcademyCover
            src={businessGrowth}
            alt="Illustration pédagogique d’une entrepreneure sénégalaise et d’un partenaire vérifiant un colis de produits artisanaux pour un nouveau canal de distribution"
          />
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary">
              FORMATION 10 · INTERMÉDIAIRE/AVANCÉ · DISPONIBLE
            </p>
            <h3 className="text-3xl font-semibold">{courseTen.title}</h3>
            <p className="text-muted-foreground">{courseTen.description}</p>
            <p className="text-sm">6 modules · 12 leçons · 6 exercices corrigés · Quiz final</p>
            <p className="text-sm text-muted-foreground">
              Parcours 1–9 recommandé · Checklist de croissance et plan d’action sur 30 jours
            </p>
            <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal">
              <Link to="/formations/developper-entreprise-croissance-partenariats-marches">
                Découvrir la formation 10
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </article>
      </section>
    </>
  );
}
