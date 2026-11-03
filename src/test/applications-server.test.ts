import { beforeEach, describe, expect, it, vi } from "vitest";
const auth = vi.hoisted(() => ({ middleware: {} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({
  requireSupabaseAuth: auth.middleware,
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: (middlewares: unknown[]) => {
        expect(middlewares).toContain(auth.middleware);
        return builder;
      },
      inputValidator: (_fn: unknown) => builder,
      handler: (fn: unknown) => fn,
    };
    return builder;
  },
}));
import {
  createMyApplication,
  getMyApplications,
  getApplication,
  saveMyApplication,
  withdrawMyApplication,
  getAdminApplications,
  decideApplication,
} from "@/lib/applications.functions";
type Result = { data: unknown; error: null | { code?: string } };
function dbMock(results: Result[], rpcResults: Result[] = []) {
  const calls: unknown[][] = [];
  const from = vi.fn((table: string) => {
    calls.push(["from", table]);
    const response = results.shift();
    const builder: Record<string, unknown> = {
      then: (resolve: (r: unknown) => unknown) => Promise.resolve(response).then(resolve),
    };
    for (const method of [
      "select",
      "eq",
      "order",
      "returns",
      "maybeSingle",
      "single",
      "insert",
      "update",
      "in",
    ])
      builder[method] = (...args: unknown[]) => {
        calls.push([method, ...args]);
        return builder;
      };
    return builder;
  });
  const rpc = vi.fn(async (...args: unknown[]) => {
    calls.push(["rpc", ...args]);
    return rpcResults.shift();
  });
  return { supabase: { from, rpc }, userId: "candidate-A", calls };
}
// The mock executes handlers directly; live RLS/trigger checks are tracked separately.
const invoke = (fn: unknown, context: unknown, data = {}) =>
  (fn as (args: unknown) => Promise<unknown>)({ context, data });
beforeEach(() => vi.clearAllMocks());
describe("Authenticated application handlers", () => {
  it("scopes candidate list to A and hides archived content", async () => {
    const db = dbMock([
      { data: [{ id: "a", opportunities: { status: "archived", title: "Hidden" } }], error: null },
    ]);
    expect(await invoke(getMyApplications, db)).toEqual([{ id: "a", opportunities: null }]);
    expect(db.calls).toContainEqual(["eq", "user_id", "candidate-A"]);
  });
  it("inaccessible B dossier is refused before reading events/profile", async () => {
    const db = dbMock([{ data: null, error: null }]);
    await expect(invoke(getApplication, db, { id: "B" })).rejects.toThrow("inaccessible");
    expect(db.calls).toContainEqual(["eq", "user_id", "candidate-A"]);
    expect(db.supabase.from).toHaveBeenCalledTimes(1);
  });
  it("existing candidature returns its id without duplicate insert", async () => {
    const db = dbMock([{ data: { id: "existing" }, error: null }]);
    expect(await invoke(createMyApplication, db, { opportunityId: "opportunity" })).toBe(
      "existing",
    );
    expect(db.calls.some((c) => c[0] === "insert")).toBe(false);
  });
  it("closed/unpublished opportunity refuses insert", async () => {
    const db = dbMock([{ data: null, error: null }], [{ data: false, error: null }]);
    await expect(invoke(createMyApplication, db, { opportunityId: "opportunity" })).rejects.toThrow(
      "plus de candidatures",
    );
    expect(db.calls.some((c) => c[0] === "insert")).toBe(false);
  });
  it("unique violation caused by concurrent creation returns the existing row", async () => {
    const db = dbMock(
      [
        { data: null, error: null },
        { data: null, error: { code: "23505" } },
        { data: { id: "concurrent" }, error: null },
      ],
      [{ data: true, error: null }],
    );
    expect(await invoke(createMyApplication, db, { opportunityId: "opportunity" })).toBe(
      "concurrent",
    );
    expect(db.calls).toContainEqual([
      "insert",
      { user_id: "candidate-A", opportunity_id: "opportunity" },
    ]);
  });
  it("submission uses only atomic owner RPC", async () => {
    const db = dbMock([], [{ data: "a", error: null }]);
    await invoke(saveMyApplication, db, {
      id: "a",
      pitch: "Projet",
      criteria_answers: {},
      submit: true,
    });
    expect(db.calls).toEqual([
      [
        "rpc",
        "save_candidate_application",
        { p_id: "a", p_pitch: "Projet", p_answers: {}, p_submit: true },
      ],
    ]);
  });
  it("withdrawal is owner-scoped and restricted to active submitted statuses", async () => {
    const db = dbMock([{ data: { id: "a" }, error: null }]);
    await invoke(withdrawMyApplication, db, { id: "a" });
    expect(db.calls).toContainEqual(["eq", "user_id", "candidate-A"]);
    expect(db.calls).toContainEqual(["in", "status", ["submitted", "under_review"]]);
  });
  it.each([getAdminApplications, decideApplication])(
    "denies non-admin before reads or decisions",
    async (fn) => {
      const db = dbMock([], [{ data: false, error: null }]);
      await expect(invoke(fn, db, { id: "a", decision: "accepted", note: "" })).rejects.toThrow(
        "administrateurs",
      );
      expect(db.supabase.from).not.toHaveBeenCalled();
      expect(db.supabase.rpc).toHaveBeenCalledTimes(1);
    },
  );
  it("decision calls review_application, not a direct update or audit write", async () => {
    const db = dbMock(
      [],
      [
        { data: true, error: null },
        { data: null, error: null },
      ],
    );
    await invoke(decideApplication, db, { id: "a", decision: "accepted", note: "Validé" });
    expect(db.calls).toContainEqual([
      "rpc",
      "review_application",
      { p_application_id: "a", p_decision: "accepted", p_note: "Validé" },
    ]);
    expect(db.supabase.from).not.toHaveBeenCalled();
  });
});
