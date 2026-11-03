import { Link, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

export function OpportunityReadError() {
  const router = useRouter();
  const client = useQueryClient();
  return (
    <div className="container-page space-y-4 py-12">
      <p role="alert">Impossible de charger les opportunités. Réessayez dans un instant.</p>
      <div className="flex flex-wrap gap-3">
        <Button
          onClick={async () => {
            client.removeQueries({ queryKey: ["public-opportunities"] });
            client.removeQueries({ queryKey: ["public-opportunity"] });
            await router.invalidate();
          }}
        >
          Réessayer
        </Button>
        <Button asChild variant="outline">
          <Link to="/opportunites" search={{}}>
            Voir les opportunités
          </Link>
        </Button>
      </div>
    </div>
  );
}
