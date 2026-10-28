import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/diagnostic")({
  head: () => ({
    meta: [
      { title: "Diagnostic — TERANGA STARTUP" },
      { name: "description", content: "Un questionnaire guidé pour évaluer votre projet et orienter vos recommandations." },
      { property: "og:title", content: "Diagnostic — TERANGA STARTUP" },
      { property: "og:description", content: "Un questionnaire guidé pour évaluer votre projet et orienter vos recommandations." },
    ],
  }),
  component: DiagnosticPage,
});

function DiagnosticPage() {
  return (
    <>
      <PageHeader eyebrow="Diagnostic" title="Diagnostic de maturité de votre projet" description="Un questionnaire guidé pour évaluer votre projet et orienter vos recommandations." />
      <section className="container-page py-12">
        <ComingSoon features={["Questionnaire en plusieurs étapes", "Score par dimension (marché, équipe, finance)", "Recommandations personnalisées", "Historique des diagnostics"]} />
      </section>
    </>
  );
}
