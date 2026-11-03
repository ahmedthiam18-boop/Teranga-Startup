import { Link } from "@tanstack/react-router";
import { Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useFavorites, useChangeFavorite } from "@/lib/favorites";
import { isRealOpportunityId } from "@/lib/opportunities";

export function FavoriteButton({ opportunityId }: { opportunityId: string }) {
  const { session, loading } = useAuth();
  const favorites = useFavorites();
  const mutation = useChangeFavorite();
  if (!isRealOpportunityId(opportunityId)) return null;
  if (loading) return null;
  if (!session)
    return (
      <Button asChild variant="outline" size="sm">
        <Link to="/connexion" search={{ redirect: `/opportunites/${opportunityId}` }}>
          <Heart className="size-4" />
          Se connecter pour sauvegarder
        </Link>
      </Button>
    );
  const saved = favorites.data?.ids.includes(opportunityId) === true;
  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        size="sm"
        aria-pressed={saved}
        disabled={favorites.isPending || mutation.isPending}
        onClick={() => {
          if (favorites.isError) void favorites.refetch();
          else mutation.mutate({ opportunityId, saved: !saved });
        }}
      >
        {mutation.isPending || favorites.isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Heart className="size-4" fill={saved ? "currentColor" : "none"} />
        )}
        {favorites.isError
          ? "Réessayer les favoris"
          : saved
            ? "Retirer des favoris"
            : "Ajouter aux favoris"}
      </Button>
      {mutation.error && (
        <p role="alert" className="text-xs text-destructive">
          {mutation.error.message}
        </p>
      )}
    </div>
  );
}
