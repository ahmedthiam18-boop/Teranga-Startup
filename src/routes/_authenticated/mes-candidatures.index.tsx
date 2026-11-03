import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { getMyApplications } from "@/lib/applications.functions";
import { APPLICATION_STATUS_LABEL } from "@/lib/applications";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { dateLabel } from "@/lib/public-opportunities";
import { OpportunityReadError } from "@/components/teranga/OpportunityReadError";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

const options = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["applications", userId],
    queryFn: () => getMyApplications(),
  });
export const Route = createFileRoute("/_authenticated/mes-candidatures/")({
  loader: async ({ context }) => {
    const { data } = await supabase.auth.getUser();
    return context.queryClient.ensureQueryData(options(data.user?.id));
  },
  head: () => ({
    meta: [
      { title: "Mes candidatures — TERANGA STARTUP" },
      { name: "description", content: "Suivez vos dossiers et décisions sur TERANGA STARTUP." },
      { property: "og:title", content: "Mes candidatures — TERANGA STARTUP" },
      { property: "og:description", content: "Vos dossiers, statuts et historique." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  pendingComponent: () => <p className="container-page py-12">Chargement des candidatures…</p>,
  errorComponent: OpportunityReadError,
  component: ApplicationsPage,
});
function ApplicationsPage() {
  const { session } = useAuth();
  const { data } = useSuspenseQuery(options(session?.user.id));
  return (
    <>
      <PageHeader
        eyebrow="Mon espace"
        title="Mes candidatures"
        description="Vos dossiers et leur suivi."
      />
      <section className="container-page space-y-5 py-10">
        <Button asChild variant="outline">
          <Link to="/opportunites">Voir les opportunités</Link>
        </Button>
        {!data.length ? (
          <p className="border-b py-8 text-muted-foreground">Aucune candidature pour le moment.</p>
        ) : (
          <ul className="divide-y">
            {data.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-4 py-6">
                <div className="min-w-0">
                  <h2 className="break-words text-lg font-semibold">
                    {row.opportunities?.title ?? "Opportunité non publiée"}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {APPLICATION_STATUS_LABEL[row.status]} · Créée le {dateLabel(row.created_at)}
                    {row.submitted_at ? ` · Soumise le ${dateLabel(row.submitted_at)}` : ""}
                  </p>
                </div>
                <Button asChild variant="outline">
                  <Link to="/mes-candidatures/$id" params={{ id: row.id }}>
                    Ouvrir le dossier
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
