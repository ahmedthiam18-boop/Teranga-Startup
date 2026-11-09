import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoDataBadge } from "@/components/teranga/DemoDataBadge";
import { courseTwo } from "@/lib/academy";
import { courses } from "@/lib/demo-data";
import entrepreneurs from "@/assets/hero-entrepreneurs.jpg";

export const Route = createFileRoute("/formations")({
  head: () => ({
    meta: [
      { title: "Formations — TERANGA STARTUP" },
      { name: "description", content: "Des parcours courts et concrets pour structurer, financer et développer votre projet." },
      { property: "og:title", content: "Formations — TERANGA STARTUP" },
      { property: "og:description", content: "Des parcours courts et concrets pour structurer, financer et développer votre projet." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FormationsPage,
});

function FormationsPage() {
  return (
    <>
      <header className="border-b bg-secondary"><div className="container-page py-10 md:py-14"><p className="font-semibold text-primary">Apprendre. Structurer. Entreprendre.</p><h1 className="mt-3 text-4xl font-semibold md:text-5xl">TERANGA ACADEMY</h1><p className="mt-4 max-w-2xl text-muted-foreground">Des parcours concrets pour construire votre projet au Sénégal, à votre rythme.</p></div></header>
      <section className="container-page py-10">
        <div className="mb-6 flex items-center gap-3"><BookOpen className="text-primary" /><h2 className="text-2xl font-semibold">Formation disponible</h2></div>
        <div className="grid gap-8 border-b pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"><img src={entrepreneurs} alt="Entrepreneurs réunis autour d’un projet" className="aspect-[4/3] w-full rounded-lg object-cover" /><div className="space-y-4"><p className="text-sm font-semibold text-primary">FORMATION 02 · DÉBUTANT</p><h3 className="text-3xl font-semibold">{courseTwo.title}</h3><p className="text-muted-foreground">{courseTwo.description}</p><p className="text-sm">6 modules · 12 leçons · 6 exercices · Quiz corrigés</p><p className="text-sm text-muted-foreground">APIX, OHADA et DGID · Sources consultées le 9 novembre 2026</p><Button asChild className="h-auto min-h-10 whitespace-normal"><Link to="/formations/creer-formaliser-entreprise-senegal">Commencer la formation<ArrowRight /></Link></Button></div></div>
        <h2 className="mt-10 text-2xl font-semibold">Exemples de parcours à venir</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">{courses.filter((c) => c.id !== "c3").map((c) => <div key={c.id} className="space-y-3 rounded-lg border bg-card p-5"><DemoDataBadge /><h3 className="text-lg font-semibold">{c.title}</h3><p className="text-sm text-muted-foreground">Contenu non disponible · aperçu de démonstration</p></div>)}</div>
      </section>
    </>
  );
}
