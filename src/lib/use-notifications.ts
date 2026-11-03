import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "./auth";
import { getMyUnreadCount } from "./notifications.functions";

export function useUnreadNotifications() {
  const { session, loading } = useAuth();
  const read = useServerFn(getMyUnreadCount);
  return useQuery({
    queryKey: ["notifications-unread", session?.user.id],
    enabled: !loading && !!session,
    queryFn: () => read(),
    staleTime: 60_000,
  });
}
