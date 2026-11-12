import { beforeEach, describe, expect, it, vi } from "vitest";
import { manualDraft, manualTemplates, registrationLink } from "@/lib/growth/tools";

const state = vi.hoisted(() => ({ admin: true, rpc: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate = (value: unknown) => value;
    const builder = {
      middleware: () => builder,
      inputValidator: (fn: typeof validate) => {
        validate = fn;
        return builder;
      },
      handler: (fn: (args: unknown) => Promise<unknown>) => async (args: { data: unknown }) =>
        fn({
          data: validate(args.data),
          context: { userId: "owner", supabase: { rpc: state.rpc, from: state.from } },
        }),
    };
    return builder;
  },
}));
import { growthAction } from "@/lib/growth/functions";
const id = "00000000-0000-4000-8000-000000000001";
const proposal = {
  title: "Brouillon",
  task_type: "Contenu" as const,
  objective: "Inscriptions",
  audience: "Entrepreneurs",
  channel: "LinkedIn" as const,
  tone: "Humain",
  body: "Texte",
};
const invoke = (data: unknown) =>
  (growthAction as unknown as (args: { data: unknown }) => Promise<unknown>)({ data });
beforeEach(() => {
  vi.clearAllMocks();
  state.admin = true;
  state.rpc.mockImplementation(async (name: string) => ({
    data: name === "has_role" ? state.admin : id,
    error: null,
  }));
  state.from.mockImplementation(() => {
    throw new Error("Unexpected table mutation");
  });
});
describe("Growth operational handlers — simulated database", () => {
  it("saves content and its child in one transactional RPC", async () => {
    expect(await invoke({ action: "save", proposal })).toBe(id);
    expect(state.rpc).toHaveBeenLastCalledWith("save_growth_proposal", {
      p_id: null,
      p_form: proposal,
    });
    expect(state.from).not.toHaveBeenCalled();
  });
  it("binds edits to the loaded revision", async () => {
    await invoke({ action: "save", id, revision: 3, proposal });
    expect(state.rpc).toHaveBeenLastCalledWith("save_growth_proposal", {
      p_id: id,
      p_revision: 3,
      p_form: proposal,
    });
  });
  it("binds human approval to the exact revision", async () => {
    await invoke({ action: "review", id, revision: 2, decision: "approved" });
    expect(state.rpc).toHaveBeenLastCalledWith("review_growth_revision", {
      p_task_id: id,
      p_revision: 2,
      p_decision: "approved",
      p_comment: "",
    });
  });
  it("does not retry failed atomic saves", async () => {
    state.rpc.mockImplementation(async (name: string) =>
      name === "has_role"
        ? { data: true, error: null }
        : { data: null, error: { message: "Revision obsolete" } },
    );
    await expect(invoke({ action: "save", id, revision: 1, proposal })).rejects.toThrow(
      "Revision obsolete",
    );
    expect(state.rpc).toHaveBeenCalledTimes(2);
  });
  it("rejects legacy approval without revision", async () => {
    await expect(invoke({ action: "decide", id, decision: "approved" })).rejects.toThrow(
      "révision explicite",
    );
    expect(state.rpc).toHaveBeenCalledTimes(1);
  });
  it.each(["review", "pause", "save"])("refuses non-admin %s before mutations", async (action) => {
    state.admin = false;
    const input =
      action === "review"
        ? { action, id, revision: 1, decision: "approved" }
        : action === "pause"
          ? { action, paused: true, confirmation: true }
          : { action, proposal };
    await expect(invoke(input)).rejects.toThrow("administrateurs");
    expect(state.rpc).toHaveBeenCalledTimes(1);
    expect(state.from).not.toHaveBeenCalled();
  });
  it("cannot overwrite a provider pause with a manual pause", async () => {
    state.from.mockReturnValue({
      select: () => ({
        maybeSingle: async () => ({
          data: { ai_pause_reason: "Provider access denied" },
          error: null,
        }),
      }),
    });
    await expect(invoke({ action: "pause", paused: true, confirmation: true })).rejects.toThrow(
      "Pause fournisseur",
    );
    expect(state.from).toHaveBeenCalledTimes(1);
  });
  it("rejects unconfirmed pause and undocumented execution", async () => {
    await expect(invoke({ action: "pause", paused: true })).rejects.toThrow();
    await expect(invoke({ action: "execute", id })).rejects.toThrow();
    expect(state.rpc).not.toHaveBeenCalled();
  });
});
describe("Organic daily tools", () => {
  it("builds same-origin registration attribution without personal data", () => {
    const url = new URL(registrationLink("https://example.test", "LinkedIn", "Série Sénégal"));
    expect(url.origin).toBe("https://example.test");
    expect(url.pathname).toBe("/auth");
    expect([...url.searchParams.keys()]).toEqual(["utm_source", "utm_medium", "utm_campaign"]);
    expect(url.searchParams.get("utm_medium")).toBe("organic_social");
    expect(url.searchParams.get("utm_campaign")).toBe("serie-senegal");
  });
  it.each(manualTemplates)("prepares %s without AI, statistics or external calls", (template) => {
    const draft = manualDraft(proposal, template);
    expect(draft).toContain("BROUILLON MANUEL");
    expect(draft).toContain("Budget publicitaire : 0 FCFA");
    expect(draft).toContain("Inscriptions");
    expect(draft).not.toMatch(/https?:\/\//);
  });
});
