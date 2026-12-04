import { beforeEach, describe, expect, it, vi } from "vitest";
import { allowedAudiences, launchOffers } from "@/lib/commercial/model";
import { ROLES, signUpSchema } from "@/lib/profiles";
const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
  publicRpc: vi.fn(),
  publicFrom: vi.fn(),
  authenticated: true,
  viewerId: null as string | null,
  allowed: ["Structures", "Investisseurs", "Institutions", "Visibilité"] as string[],
  role: "entrepreneur",
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/lib/commercial/public.server", () => ({
  commercialPublicClient: () => ({ rpc: state.publicRpc, from: state.publicFrom }),
  commercialViewerClient: async () => ({
    client: { rpc: state.publicRpc, from: state.publicFrom },
    userId: state.viewerId,
  }),
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let protectedFn = false;
    let validate = (v: unknown) => v;
    const builder = {
      middleware: () => {
        protectedFn = true;
        return builder;
      },
      inputValidator: (fn: typeof validate) => {
        validate = fn;
        return builder;
      },
      handler:
        (fn: (args: unknown) => Promise<unknown>) =>
        async (args: { data?: unknown } = {}) => {
          if (protectedFn && !state.authenticated)
            throw new Error("Unauthorized (middleware simulé)");
          return fn({
            data: validate(args.data),
            context: { userId: "verified-user", supabase: { rpc: state.rpc, from: state.from } },
          });
        },
    };
    return builder;
  },
}));
import {
  getAdminCommercial,
  getPublicOffers,
  requestCommercialTrial,
  saveCommercial,
  submitCommercialRequest,
} from "@/lib/commercial/functions";
const invoke = (fn: unknown, data?: unknown) =>
  (fn as (args: { data?: unknown }) => Promise<unknown>)({ data });
beforeEach(() => {
  vi.clearAllMocks();
  state.authenticated = true;
  state.rpc.mockImplementation(async (name: string) => ({
    data: name === "has_role" ? true : "saved",
    error: null,
  }));
  const selection = {
    order: () => selection,
    limit: async () => ({ data: [], error: null }),
    then: (resolve: (v: unknown) => unknown) =>
      Promise.resolve({ data: [], error: null }).then(resolve),
    eq: () => selection,
    maybeSingle: async () => ({ data: { key: "pro-essentiel" }, error: null }),
  };
  state.from.mockReturnValue({ select: () => selection });
  state.viewerId = null;
  state.allowed = ["Structures", "Investisseurs", "Institutions", "Visibilité"];
  state.role = "entrepreneur";
  state.publicFrom.mockImplementation((table: string) =>
    table === "profiles"
      ? {
          select: () => ({
            eq: () => ({ maybeSingle: async () => ({ data: { role: state.role }, error: null }) }),
          }),
        }
      : { select: async () => ({ data: [], error: null }) },
  );
  state.publicRpc.mockImplementation(async (name: string) =>
    name === "my_commercial_audiences"
      ? { data: state.allowed, error: null }
      : { data: null, error: null },
  );
});
describe("Commandes commerciales — simulation sans données persistées", () => {
  it.each([getAdminCommercial, saveCommercial])(
    "refuse non-admin avant accès métier",
    async (fn) => {
      state.rpc.mockResolvedValue({ data: false, error: null });
      const offer = launchOffers[0];
      if (!offer) throw new Error("Offre absente");
      await expect(invoke(fn, { entity: "offer", form: offer })).rejects.toThrow("Accès réservé");
      expect(state.from).not.toHaveBeenCalled();
      expect(state.rpc).toHaveBeenCalledTimes(1);
    },
  );
  it.each([getAdminCommercial, saveCommercial])(
    "refuse visiteur avec middleware simulé",
    async (fn) => {
      state.authenticated = false;
      await expect(invoke(fn)).rejects.toThrow("Unauthorized");
      expect(state.rpc).not.toHaveBeenCalled();
    },
  );
  it("un échec de vérification du rôle ferme l’accès", async () => {
    state.rpc.mockResolvedValue({ data: true, error: { message: "unavailable" } });
    await expect(invoke(getAdminCommercial)).rejects.toThrow("Accès réservé");
    expect(state.from).not.toHaveBeenCalled();
  });
  it("admin lit les quatre ensembles et les valeurs initiales fusionnées", async () => {
    expect(await invoke(getAdminCommercial)).toMatchObject({
      offers: launchOffers,
      requests: [],
      subscriptions: [],
      audit: [],
    });
    expect(state.rpc).toHaveBeenCalledWith("has_role", {
      _user_id: "verified-user",
      _role: "admin",
    });
    expect(state.from).toHaveBeenCalledTimes(4);
  });
  it("enregistre l’offre via le RPC existant", async () => {
    const offer = launchOffers[0];
    if (!offer) throw new Error("Offre absente");
    await invoke(saveCommercial, { entity: "offer", form: offer });
    expect(state.rpc).toHaveBeenLastCalledWith("save_commercial", {
      p_entity: "offer",
      p_id: offer.key,
      p_form: offer,
    });
  });
  it("sauvegarde statut/notes de demande via RPC sans écriture directe", async () => {
    const id = "00000000-0000-4000-8000-000000000001";
    const form = { status: "contactee", notes: "Note privée" };
    await invoke(saveCommercial, { entity: "request", id, form });
    expect(state.rpc).toHaveBeenLastCalledWith("save_commercial", {
      p_entity: "request",
      p_id: id,
      p_form: form,
    });
    expect(state.from).not.toHaveBeenCalled();
  });
  it("refuse un abonnement dont l’offre n’est pas persistée", async () => {
    state.from.mockReturnValue({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
    });
    await expect(
      invoke(saveCommercial, {
        entity: "subscription",
        form: {
          organization: "Organisation",
          offer_key: "pro-essentiel",
          status: "en_attente",
          start_date: "",
          end_date: "",
          notes: "",
          confirm_activation: false,
        },
      }),
    ).rejects.toThrow("Enregistrez la formule");
    expect(state.rpc).toHaveBeenCalledTimes(1);
  });
  it("lecture publique sans données privées", async () => {
    expect(((await invoke(getPublicOffers)) as { offers: unknown }).offers).toEqual(launchOffers);
    expect(state.publicFrom).toHaveBeenCalledWith("commercial_offers");
    expect(state.from).not.toHaveBeenCalled();
  });
  it("demande valide transmise au RPC public, sans exposer son enregistrement", async () => {
    const form = {
      offer_key: "pro-essentiel",
      kind: "devis",
      organization: "Organisation",
      contact_name: "Contact",
      email: "contact@example.test",
      message: "",
      consent: true,
      website: "",
    };
    expect(await invoke(submitCommercialRequest, form)).toEqual({ saved: true });
    expect(state.publicRpc).toHaveBeenCalledWith("submit_commercial_request", { p_form: form });
  });
  it("offre inactive refusée avant dépôt", async () => {
    const offer = launchOffers[0];
    if (!offer) throw new Error("Offre absente");
    state.publicFrom.mockReturnValue({
      select: async () => ({ data: [{ ...offer, active: false }], error: null }),
    });
    await expect(
      invoke(submitCommercialRequest, {
        offer_key: offer.key,
        kind: "devis",
        organization: "Organisation",
        contact_name: "Contact",
        email: "contact@example.test",
        message: "",
        consent: true,
        website: "",
      }),
    ).rejects.toThrow("Offre indisponible");
    expect(state.publicRpc).not.toHaveBeenCalledWith(
      "submit_commercial_request",
      expect.anything(),
    );
  });
  it.each([
    { consent: false },
    { website: "robot" },
    { email: "invalid" },
    { organization: " " },
    { contact_name: null },
    { message: "x".repeat(2001) },
  ])("refuse une demande invalide avant tout accès externe : %j", async (override) => {
    await expect(
      invoke(submitCommercialRequest, {
        offer_key: "pro-essentiel",
        kind: "devis",
        organization: "Organisation",
        contact_name: "Contact",
        email: "contact@example.test",
        message: "",
        consent: true,
        website: "",
        ...override,
      }),
    ).rejects.toThrow("Vérifiez les champs");
    expect(state.publicFrom).not.toHaveBeenCalled();
    expect(state.publicRpc).not.toHaveBeenCalled();
  });
  it.each([
    ["Veuillez patienter avant une nouvelle demande", "Veuillez patienter"],
    ["private database detail", "La demande n’a pas pu être enregistrée"],
  ])("masque les détails privés de l’erreur RPC %s", async (message, expected) => {
    state.publicRpc.mockImplementation(async (name: string) =>
      name === "my_commercial_audiences"
        ? { data: state.allowed, error: null }
        : { data: null, error: { message } },
    );
    await expect(
      invoke(submitCommercialRequest, {
        offer_key: "pro-essentiel",
        kind: "devis",
        organization: "Organisation",
        contact_name: "Contact",
        email: "contact@example.test",
        message: "",
        consent: true,
        website: "",
      }),
    ).rejects.toThrow(expected);
  });
  it("une erreur de lecture publique n’est pas déguisée en catalogue chargé", async () => {
    state.publicFrom.mockReturnValue({
      select: async () => ({ data: null, error: { message: "private" } }),
    });
    await expect(invoke(getPublicOffers)).rejects.toThrow("Impossible de charger les offres");
  });
});

const form = (offer_key: string) => ({
  offer_key,
  kind: "devis",
  organization: "Organisation",
  contact_name: "Contact",
  email: "contact@example.test",
  message: "",
  consent: true,
  website: "",
});
const audienceOf = (rows: { audience: string }[]) => [...new Set(rows.map((o) => o.audience))];
describe("Offres par profil — rôle réel lu côté serveur (simulation)", () => {
  it.each([
    ["anonyme", null, "entrepreneur", ["Visibilité"], "anonymous"],
    ["entrepreneur", "u1", "entrepreneur", ["Visibilité"], "entrepreneur"],
    ["startup", "u1", "startup", ["Visibilité"], "startup"],
    ["partenaire", "u1", "partner", ["Structures", "Visibilité"], "partner"],
    ["investisseur", "u1", "investor", ["Investisseurs", "Visibilité"], "investor"],
    ["institution", "u1", "institution", ["Institutions", "Visibilité"], "institution"],
  ])("%s ne reçoit que ses catégories", async (_l, uid, role, allowed, viewer) => {
    state.viewerId = uid;
    state.role = role;
    state.allowed = allowed;
    const res = (await invoke(getPublicOffers)) as {
      offers: { audience: string }[];
      viewer: string;
    };
    expect(audienceOf(res.offers).sort()).toEqual([...allowed].sort());
    expect(res.viewer).toBe(viewer);
  });
  it("admin reçoit toutes les catégories", async () => {
    state.viewerId = "admin";
    const res = (await invoke(getPublicOffers)) as {
      offers: { audience: string }[];
      viewer: string;
    };
    expect(audienceOf(res.offers).sort()).toEqual(
      ["Structures", "Investisseurs", "Institutions", "Visibilité"].sort(),
    );
    expect(res.viewer).toBe("admin");
  });
  it("une ligne d’une autre catégorie renvoyée par erreur reste filtrée", async () => {
    state.allowed = ["Visibilité"];
    const pro = launchOffers.find((o) => o.key === "pro-reseau");
    state.publicFrom.mockReturnValue({ select: async () => ({ data: [pro], error: null }) });
    const res = (await invoke(getPublicOffers)) as { offers: { key: string }[] };
    expect(res.offers.map((o) => o.key)).not.toContain("pro-reseau");
  });
  it.each([
    ["anonyme", null, "entrepreneur", ["Visibilité"], "pro-essentiel"],
    ["entrepreneur", "u1", "entrepreneur", ["Visibilité"], "institution"],
    ["partenaire", "u1", "partner", ["Structures", "Visibilité"], "invest"],
    ["investisseur", "u1", "investor", ["Investisseurs", "Visibilité"], "pro-business"],
    ["institution", "u1", "institution", ["Institutions", "Visibilité"], "invest-pro"],
  ])("%s : demande cross-audience refusée avant le dépôt", async (_l, uid, role, allowed, key) => {
    state.viewerId = uid;
    state.role = role;
    state.allowed = allowed;
    await expect(invoke(submitCommercialRequest, form(key))).rejects.toThrow("Offre indisponible");
    expect(state.publicRpc).not.toHaveBeenCalledWith(
      "submit_commercial_request",
      expect.anything(),
    );
  });
  it("demande Visibilité acceptée pour un visiteur anonyme", async () => {
    state.allowed = ["Visibilité"];
    expect(await invoke(submitCommercialRequest, form("visibilite-evenement"))).toEqual({
      saved: true,
    });
  });
  it("refus base « non autorisée » masqué en offre indisponible", async () => {
    state.publicRpc.mockImplementation(async (name: string) =>
      name === "my_commercial_audiences"
        ? { data: state.allowed, error: null }
        : { data: null, error: { message: "Offre non autorisée pour votre profil" } },
    );
    await expect(invoke(submitCommercialRequest, form("pro-essentiel"))).rejects.toThrow(
      "Offre indisponible",
    );
  });
});

describe("Essais et règles de profil", () => {
  it("essai hors audience refusé par la base, message explicite", async () => {
    state.rpc.mockResolvedValue({
      data: null,
      error: { message: "Offre non autorisée pour votre profil" },
    });
    await expect(
      invoke(requestCommercialTrial, { offer_key: "invest", consent: true }),
    ).rejects.toThrow("pour votre profil");
  });
  it("essai autorisé transmis tel quel (Partenaire/Investisseur)", async () => {
    state.rpc.mockResolvedValue({ data: "id", error: null });
    expect(
      await invoke(requestCommercialTrial, { offer_key: "pro-essentiel", consent: true }),
    ).toEqual({
      requested: true,
    });
  });
  it.each(["institution", "visibilite-evenement"])("aucun essai pour %s", async (k) => {
    await expect(invoke(requestCommercialTrial, { offer_key: k, consent: true })).rejects.toThrow();
    expect(state.rpc).not.toHaveBeenCalled();
  });
  it("règles d’audience par profil", () => {
    expect(allowedAudiences("anonymous")).toEqual(["Visibilité"]);
    expect(allowedAudiences("entrepreneur")).toEqual(["Visibilité"]);
    expect(allowedAudiences("startup")).toEqual(["Visibilité"]);
    expect(allowedAudiences("partner")).toEqual(["Structures", "Visibilité"]);
    expect(allowedAudiences("investor")).toEqual(["Investisseurs", "Visibilité"]);
    expect(allowedAudiences("institution")).toEqual(["Institutions", "Visibilité"]);
    expect(allowedAudiences("admin")).toHaveLength(4);
  });
  it("Institution sélectionnable à l’inscription, admin jamais", () => {
    expect(ROLES.map((r) => r.value)).toContain("institution");
    expect(ROLES.map((r) => r.value)).not.toContain("admin");
    const base = {
      fullName: "Nom Test",
      email: "a@example.test",
      phone: "",
      password: "motdepasse1",
      confirm: "motdepasse1",
    };
    expect(signUpSchema.safeParse({ ...base, role: "institution" }).success).toBe(true);
    expect(signUpSchema.safeParse({ ...base, role: "admin" }).success).toBe(false);
  });
});
