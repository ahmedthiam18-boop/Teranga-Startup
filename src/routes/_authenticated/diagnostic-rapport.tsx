import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/teranga/Logo";
import { useAuth } from "@/lib/auth";
import { getDiagnosticReport } from "@/lib/diagnostic.functions";
import { FullReportView, Paywall, PreviewCard } from "@/components/diagnostic/DiagnosticReport";

export const Route = createFileRoute("/_authenticated/diagnostic-rapport")({
  head: () => ({
    meta: [
      { title: "Mon rapport de diagnostic — TERANGA STARTUP" },
      { name: "description", content: "Votre rapport de diagnostic entrepreneurial privé." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReportPage,
});

function ReportPage() {
  const { session } = useAuth();
  const user = session?.user;
  const load = useServerFn(getDiagnosticReport);
  const q = useQuery({
    queryKey: ["diagnostic-report", user?.id],
    queryFn: () => load(),
    enabled: !!user,
  });
  return (
    <>
      <div className="print:hidden">
        <PageHeader
          eyebrow="Mon espace"
          title="Rapport de diagnostic"
          description="Votre rapport privé, calculé à partir de vos réponses."
        />
      </div>
      <div className="container-page max-w-4xl py-8">
        <div className="mb-6 hidden print:block">
          <Logo />
        </div>
        {q.isPending ? (
          <Loader2 className="mx-auto size-6 animate-spin text-primary" aria-label="Chargement" />
        ) : q.error ? (
          <p role="alert" className="text-destructive">
            Impossible de charger votre rapport.
          </p>
        ) : q.data.state === "incomplete" ? (
          <div className="rounded-xl border p-6 text-center">
            <p>Terminez votre diagnostic pour obtenir votre aperçu gratuit.</p>
            <Button asChild className="mt-4">
              <Link to="/diagnostic">Faire le diagnostic</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            <PreviewCard preview={q.data.preview} />
            {q.data.state === "full" ? (
              <FullReportView full={q.data.full} />
            ) : (
              <Paywall preview={q.data.preview} />
            )}
          </div>
        )}
      </div>
    </>
  );
}
