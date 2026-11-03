import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "./auth";
import { changeMyFavorite, getMyFavorites } from "./favorites.functions";

export function useFavorites() {
  const { session, loading } = useAuth();
  const read = useServerFn(getMyFavorites);
  return useQuery({
    queryKey: ["favorites", session?.user.id],
    enabled: !loading && !!session,
    queryFn: () => read(),
  });
}
export function useChangeFavorite() {
  const change = useServerFn(changeMyFavorite);
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: { opportunityId: string; saved: boolean }) => change({ data }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["favorites"] }),
  });
}
