import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyOpportunityForm } from "@/lib/opportunities-admin/schema";
import { emptyOrgForm } from "@/lib/ecosystem";

// Simulated transport/database only: execute the real auth middleware, validators
// and admin handlers. These tests are NOT live token, RLS or account A/B evidence.
const mocks = vi.hoisted(() => ({ request: vi.fn(), client: vi.fn() }));
vi.mock("@tanstack/react-start/server", () => ({ getRequest: mocks.request }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.client }));
vi.mock("ai", () => ({ APICallError: { isInstance: () => false } }));
vi.mock("@tanstack/react-start", () => ({
  createMiddleware: () => ({ server: (fn: unknown) => fn }),
  createServerFn: () => {
    type Args = { context: Record<string, unknown>; data: unknown };
    type Middleware = (args: {
      next: (result: { context: Record<string, unknown> }) => Promise<unknown>;
    }) => Promise<unknown>;
    let middleware: Middleware[] = [];
    let validate: (data: unknown) => unknown = (data) => data;
    const builder = {
      middleware: (value: Middleware[]) => {
        middleware = value;
        return builder;
      },
      inputValidator: (value: typeof validate) => {
        validate = value;
        return builder;
      },
      handler: (handler: (args: Args) => Promise<unknown>) => async (args: Args) => {
        const data = validate(args.data);
        const run = (index: number, context: Record<string, unknown>): Promise<unknown> => {
          const current = middleware[index];
          if (!current) return handler({ data, context });
          return current({ next: (result) => run(index + 1, { ...context, ...result.context }) });
        };
        return run(0, args.context);
      },
    };
    return builder;
  },
}));

import {
  listAdminOpportunities,
  saveOpportunity,
  setOpportunityStatus,
} from "@/lib/opportunities-admin/functions";
import { getAdminApplications, decideApplication } from "@/lib/applications.functions";
import { listAdminOrgs, listOrgEvents, saveOrg, transitionOrg } from "@/lib/ecosystem.functions";
import {
  listProposals,
  proposalEvents,
  reviewProposal,
  saveProposalNotes,
} from "@/lib/ecosystem-proposals.functions";
import { getGrowth, growthAction } from "@/lib/growth/functions";
import { generateGrowth } from "@/lib/growth/ai.functions";
import {
  listAdminNews,
  saveNewsArticle,
  publishNewsArticle,
  archiveNewsArticle,
} from "@/lib/news-admin.functions";
import { emptyNewsArticleForm } from "@/lib/news";

const id = "00000000-0000-4000-8000-000000000001";
const authenticatedId = "00000000-0000-4000-8000-000000000002";
const proposal = {
  title: "Test unitaire",
  task_type: "Contenu",
  objective: "Navigation",
  audience: "Entrepreneurs",
  channel: "LinkedIn",
  tone: "Simple",
  body: "",
};
const cases: [string, unknown, unknown][] = [
  ["listAdminOpportunities", listAdminOpportunities, {}],
  [
    "saveOpportunity",
    saveOpportunity,
    {
      form: {
        ...emptyOpportunityForm,
        title: "Test unitaire",
        organization: "Test",
        summary: "Validation uniquement en mémoire, sans insertion.",
        source: "Test",
      },
    },
  ],
  ["setOpportunityStatus", setOpportunityStatus, { id, status: "published" }],
  ["getAdminApplications", getAdminApplications, {}],
  ["decideApplication", decideApplication, { id, decision: "accepted", note: "" }],
  ["listAdminOrgs", listAdminOrgs, {}],
  ["listOrgEvents", listOrgEvents, { id }],
  ["saveOrg", saveOrg, { form: { ...emptyOrgForm, name: "Test", slug: "test" } }],
  ["transitionOrg", transitionOrg, { id, to: "published", note: "" }],
  ["listProposals", listProposals, {}],
  ["proposalEvents", proposalEvents, { id }],
  ["reviewProposal", reviewProposal, { id, decision: "approved", note: "" }],
  ["saveProposalNotes", saveProposalNotes, { id, notes: "Test" }],
  ["getGrowth", getGrowth, {}],
  ["growthAction/save", growthAction, { action: "save", proposal }],
  ["growthAction/submit", growthAction, { action: "submit", id }],
  ["growthAction/decide", growthAction, { action: "decide", id, decision: "approved" }],
  ["growthAction/schedule", growthAction, { action: "schedule", id, date: "2026-11-12T06:00:00Z" }],
  [
    "growthAction/metric",
    growthAction,
    {
      action: "metric",
      name: "Test",
      value: 0,
      classification: "goal",
      source: "Test",
      channel: "LinkedIn",
      date: "2026-11-12",
    },
  ],
  [
    "growthAction/settings",
    growthAction,
    {
      action: "settings",
      tone: "Simple",
      audiences: "Test",
      objectives: "Test",
    },
  ],
  ["generateGrowth", generateGrowth, proposal],
  ["listAdminNews", listAdminNews, {}],
  [
    "saveNewsArticle",
    saveNewsArticle,
    {
      form: {
        ...emptyNewsArticleForm,
        slug: "test-autorisation-editoriale",
        title: "Test d’autorisation éditoriale",
        summary: "Validation simulée sans aucune insertion de contenu.",
        content: "Validation simulée sans accès à la base de données.",
        author_name: "Test serveur",
      },
    },
  ],
  ["publishNewsArticle", publishNewsArticle, { id }],
  ["archiveNewsArticle", archiveNewsArticle, { id }],
];
const invoke = (fn: unknown, data: unknown) =>
  (fn as (args: unknown) => Promise<unknown>)({
    data,
    // A forged identity must be replaced by the middleware's validated claims.
    context: { userId: id },
  });

let rpc: ReturnType<typeof vi.fn>;
let from: ReturnType<typeof vi.fn>;
let getClaims: ReturnType<typeof vi.fn>;
let externalFetch: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("SUPABASE_URL", "https://unit-test.invalid");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "unit-test-publishable");
  mocks.request.mockReturnValue(
    new Request("https://unit-test.invalid", {
      headers: { authorization: "Bearer simulated.unit.token" },
    }),
  );
  rpc = vi.fn().mockResolvedValue({ data: false, error: null });
  from = vi.fn(() => {
    throw new Error("Forbidden database access reached");
  });
  getClaims = vi
    .fn()
    .mockResolvedValue({ data: { claims: { sub: authenticatedId } }, error: null });
  mocks.client.mockReturnValue({ rpc, from, auth: { getClaims } });
  externalFetch = vi.fn(() => {
    throw new Error("Forbidden external call reached");
  });
  vi.stubGlobal("fetch", externalFetch);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe.each(cases)("%s — simulated server authorization", (_name, fn, data) => {
  it("rejects an authenticated non-admin before any private read, write or external call", async () => {
    await expect(invoke(fn, data)).rejects.toThrow("administrateurs");
    expect(getClaims).toHaveBeenCalledWith("simulated.unit.token");
    expect(rpc.mock.calls).toEqual([["has_role", { _user_id: authenticatedId, _role: "admin" }]]);
    expect(from).not.toHaveBeenCalled();
    expect(externalFetch).not.toHaveBeenCalled();
  });
  it("fails closed when the role lookup reports an error even with data=true", async () => {
    rpc.mockResolvedValue({ data: true, error: { message: "Simulated role service failure" } });
    await expect(invoke(fn, data)).rejects.toThrow("administrateurs");
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(from).not.toHaveBeenCalled();
    expect(externalFetch).not.toHaveBeenCalled();
  });
  it("rejects a visitor without a bearer before creating a database client", async () => {
    mocks.request.mockReturnValue(new Request("https://unit-test.invalid"));
    await expect(invoke(fn, data)).rejects.toThrow("Unauthorized");
    expect(mocks.client).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalled();
    expect(from).not.toHaveBeenCalled();
    expect(externalFetch).not.toHaveBeenCalled();
  });
});

describe("real auth middleware with simulated claims verification", () => {
  it("rejects an expired or invalid token before checking the role", async () => {
    getClaims.mockResolvedValue({ data: null, error: { message: "Expired token" } });
    await expect(invoke(getGrowth, {})).rejects.toThrow("Unauthorized: Invalid token");
    expect(rpc).not.toHaveBeenCalled();
    expect(from).not.toHaveBeenCalled();
  });
  it("rejects claims without a user identity before checking the role", async () => {
    getClaims.mockResolvedValue({ data: { claims: {} }, error: null });
    await expect(invoke(getGrowth, {})).rejects.toThrow("Unauthorized: No user ID");
    expect(rpc).not.toHaveBeenCalled();
    expect(from).not.toHaveBeenCalled();
  });
});
