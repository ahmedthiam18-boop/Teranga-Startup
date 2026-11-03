import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import type { Profile } from "@/lib/profiles";
import { getMyAdminRole } from "@/lib/admin-role.functions";

type AuthCtx = { session: Session | null; loading: boolean };
const Ctx = createContext<AuthCtx>({ session: null, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthCtx>({ session: null, loading: true });
  const qc = useQueryClient();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setState({ session, loading: false });
      if (event === "SIGNED_OUT") qc.clear();
      else if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        void qc.invalidateQueries({ queryKey: ["profile"] });
        void qc.invalidateQueries({ queryKey: ["permissions", "admin"] });
      }
    });
    supabase.auth
      .getSession()
      .then(({ data: d }) => setState({ session: d.session, loading: false }));
    return () => data.subscription.unsubscribe();
  }, [qc]);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

export function useProfile() {
  const { session } = useAuth();
  const uid = session?.user.id;
  return useQuery({
    queryKey: ["profile", uid],
    enabled: !!uid,
    queryFn: async (): Promise<Profile | null> => {
      if (!uid) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", uid)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useIsAdmin() {
  const { session, loading } = useAuth();
  const uid = session?.user.id;
  const checkRole = useServerFn(getMyAdminRole);
  return useQuery({
    queryKey: ["permissions", "admin", uid],
    enabled: !loading && !!uid,
    staleTime: 0,
    gcTime: 0,
    retry: 3,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchOnReconnect: "always",
    queryFn: async () => {
      if (!uid) throw new Error("Session requise pour vérifier les permissions.");
      const result = await checkRole();
      // A session switch must never populate another identity's permission cache.
      if (result.userId !== uid) throw new Error("La session a changé. Réessayez.");
      return result.isAdmin;
    },
  });
}
