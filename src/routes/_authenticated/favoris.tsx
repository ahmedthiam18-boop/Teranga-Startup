import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/teranga/EmptyState";
import { PublishedOpportunityCard } from "@/components/teranga/PublishedOpportunityCard";
import { useFavorites, useChangeFavorite } from "@/lib/favorites";

export const Route = createFileRoute("/_authenticated/favoris")({
  head: () => ({
    meta: [
      { title: "Favoris — TERANGA STARTUP" },
      {
        name: "description",
        content: "Retrouvez vos opportunités sauvegardées sur TERANGA STARTUP.",
      },
      { property: "og:title", content: "Favoris — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Retrouvez les opportunités, startups et ressources que vous avez sauvegardées.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FavorisPage,
});

function FavorisPage() {
  const favorites = useFavorites();
  const remove = useChangeFavorite();
  const visibleIds = new Set(favorites.data?.items.map((item) => item.id));
  const hidden = favorites.data?.ids.filter((id) => !visibleIds.has(id)) ?? [];
  return (
    <>
      <PageHeader
        eyebrow="Favoris"
        title="Mes favoris"
        description="Vos opportunités sauvegardées."
      />
      <section className="container-page space-y-6 py-12">
        {favorites.isPending ? (
          <p>Chargement de vos favoris…</p>
        ) : favorites.isError ? (
          <div className="space-y-3">
            <p role="alert">Impossible de charger vos favoris.</p>
            <Button onClick={() => void favorites.refetch()}>Réessayer</Button>
          </div>
        ) : !favorites.data?.ids.length ? (
          <EmptyState
            title="Aucun favori pour le moment"
            description="Vos opportunités sauvegardées apparaîtront ici."
          />
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {favorites.data.items.map((item) => (
                <PublishedOpportunityCard key={item.id} opportunity={item} />
              ))}
            </div>
            {hidden.map((id) => (
              <div
                key={id}
                className="flex flex-wrap items-center justify-between gap-4 border-b py-4"
              >
                <p>Cette opportunité n’est plus disponible publiquement.</p>
                <Button
                  variant="outline"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate({ opportunityId: id, saved: false })}
                >
                  Retirer des favoris
                </Button>
              </div>
            ))}
            {remove.error && (
              <p role="alert" className="text-destructive">
                {remove.error.message}
              </p>
            )}
          </>
        )}
      </section>
    </>
  );
}
