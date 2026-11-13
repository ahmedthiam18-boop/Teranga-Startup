import { Link, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

export function NewsReadError() {
  const router = useRouter();
  const client = useQueryClient();
  return (
    <div className="container-page space-y-4 py-12" role="alert">
      <h1 className="text-2xl">Impossible de charger les actualités</h1>
      <p className="text-muted-foreground">Vérifiez votre connexion puis réessayez.</p>
      <div className="flex gap-3">
        <Button
          onClick={async () => {
            client.removeQueries({ queryKey: ["public-news"] });
            client.removeQueries({ queryKey: ["public-news-article"] });
            await router.invalidate();
          }}
        >
          Réessayer
        </Button>
        <Button asChild variant="outline">
          <Link to="/actualites" search={{}}>
            Toutes les actualités
          </Link>
        </Button>
      </div>
    </div>
  );
}
