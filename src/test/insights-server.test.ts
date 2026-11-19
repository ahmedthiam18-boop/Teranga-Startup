import { beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ authenticated: true, rpc: vi.fn(), adminRpc: vi.fn() }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { rpc: state.adminRpc },
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let protectedFn = false;
    let validator = (v: unknown) => v;
    const builder = {
      middleware: () => {
        protectedFn = true;
        return builder;
      },
      inputValidator: (fn: typeof validator) => {
        validator = fn;
        return builder;
      },
      handler:
        (fn: (args: unknown) => Promise<unknown>) =>
        async (args: { data?: unknown } = {}) => {
          if (protectedFn && !state.authenticated) throw new Error("Unauthorized");
          return fn({
            data: validator(args.data),
            context: { userId: "session-owner", supabase: { rpc: state.rpc } },
          });
        },
    };
    return builder;
  },
}));
import { getInsights } from "@/lib/insights/functions";
import { recordTraffic } from "@/lib/insights/traffic.functions";
const invoke = (fn: unknown, data?: unknown) =>
  (fn as (v: { data?: unknown }) => Promise<unknown>)({ data });
const filter = { from: "2026-11-01", to: "2026-11-19" };
beforeEach(() => {
  vi.clearAllMocks();
  state.authenticated = true;
  state.rpc.mockImplementation(async (name) => ({
    data: name === "has_role" ? true : { commercial: { confirmed_payments: 0 } },
    error: null,
  }));
  state.adminRpc.mockResolvedValue({ error: null });
});
describe("INSIGHTS serveur — transport simulé, aucune donnée persistée", () => {
  it("refuse le visiteur avant accès aux agrégats", async () => {
    state.authenticated = false;
    await expect(invoke(getInsights, filter)).rejects.toThrow("Unauthorized");
    expect(state.rpc).not.toHaveBeenCalled();
  });
  it("refuse non-admin avant calcul", async () => {
    state.rpc.mockResolvedValue({ data: false, error: null });
    await expect(invoke(getInsights, filter)).rejects.toThrow("Accès réservé");
    expect(state.rpc).toHaveBeenCalledTimes(1);
  });
  it("ferme l’accès si la vérification du rôle échoue", async () => {
    state.rpc.mockResolvedValue({ data: true, error: { message: "private" } });
    await expect(invoke(getInsights, filter)).rejects.toThrow("Accès réservé");
    expect(state.rpc).toHaveBeenCalledTimes(1);
  });
  it("admin utilise uniquement les agrégats protégés et garde CA confirmé à zéro", async () => {
    expect(await invoke(getInsights, filter)).toEqual({ commercial: { confirmed_payments: 0 } });
    expect(state.rpc).toHaveBeenLastCalledWith("insights_summary_v2", {
      p_from: filter.from,
      p_to: filter.to,
    });
  });
  it("n’expose pas les erreurs internes du calcul", async () => {
    state.rpc.mockImplementation(async (name) => ({
      data: name === "has_role",
      error: name === "has_role" ? null : { message: "private" },
    }));
    await expect(invoke(getInsights, filter)).rejects.toThrow("Impossible de calculer");
  });
  it.each([
    { metric: "page_views", count: 999 },
    { metric: "page_views", user_id: "someone" },
    { metric: "revenue" },
    { metric: "opportunity_views", opportunity: "demo-1" },
  ])("rejette toute valeur, identité ou fiche démo injectée : %j", async (input) => {
    await expect(invoke(recordTraffic, input)).rejects.toThrow();
    expect(state.adminRpc).not.toHaveBeenCalled();
  });
  it("ne transmet que le type fixe du compteur", async () => {
    await invoke(recordTraffic, { metric: "page_views" });
    expect(state.adminRpc).toHaveBeenCalledWith("record_insights_view", { p_metric: "page_views" });
  });
});
