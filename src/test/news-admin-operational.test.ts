import { beforeEach, describe, expect, it, vi } from "vitest";
import { emptyNewsArticleForm } from "@/lib/news";

const state = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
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
          context: { userId: "admin-test", supabase: { rpc: state.rpc, from: state.from } },
        }),
    };
    return builder;
  },
}));

import {
  archiveNewsArticle,
  listAdminNews,
  publishNewsArticle,
  saveNewsArticle,
} from "@/lib/news-admin.functions";
const id = "00000000-0000-4000-8000-000000000001";
const form = {
  ...emptyNewsArticleForm,
  slug: "fixture-admin-memoire",
  title: "Fixture admin en mémoire",
  summary: "Fixture simulée sans écriture dans une base réelle.",
  content: "Contenu simulé sans valeur éditoriale.",
  author_name: "Test admin",
};
const invoke = (fn: unknown, data: unknown) =>
  (fn as (args: { data: unknown }) => Promise<unknown>)({ data });

beforeEach(() => {
  vi.clearAllMocks();
  state.rpc.mockImplementation(async (name: string) => ({
    data: name === "has_role" ? true : name === "save_news_article" ? id : null,
    error: null,
  }));
  state.from.mockReturnValue({
    select: () => ({
      order: async () => ({
        data: [
          {
            ...form,
            id,
            created_at: "",
            updated_at: "",
            created_by: "admin-test",
            updated_by: "admin-test",
            published_at: null,
            published_by: null,
            scheduled_for: null,
          },
        ],
        error: null,
      }),
    }),
  });
});

describe("Actualités — commandes admin avec base simulée", () => {
  it("crée et modifie uniquement via la commande transactionnelle", async () => {
    expect(await invoke(saveNewsArticle, { form })).toBe(id);
    expect(state.rpc).toHaveBeenLastCalledWith("save_news_article", { p_id: null, p_form: form });
    await invoke(saveNewsArticle, { id, form });
    expect(state.rpc).toHaveBeenLastCalledWith("save_news_article", { p_id: id, p_form: form });
    expect(state.from).not.toHaveBeenCalled();
  });

  it("publie et archive par leurs commandes dédiées, sans suppression", async () => {
    await invoke(publishNewsArticle, { id });
    expect(state.rpc).toHaveBeenLastCalledWith("publish_news_article", { p_id: id });
    await invoke(archiveNewsArticle, { id });
    expect(state.rpc).toHaveBeenLastCalledWith("archive_news_article", { p_id: id });
    expect(state.from).not.toHaveBeenCalled();
  });

  it("transforme le refus de slug dupliqué en message utile sans réessayer", async () => {
    state.rpc.mockImplementation(async (name: string) =>
      name === "has_role"
        ? { data: true, error: null }
        : { data: null, error: { code: "23505", message: "duplicate key" } },
    );
    await expect(invoke(saveNewsArticle, { form })).rejects.toThrow("Ce slug est déjà utilisé.");
    expect(state.rpc).toHaveBeenCalledTimes(2);
  });

  it("charge la liste seulement après le contrôle du rôle", async () => {
    const rows = await invoke(listAdminNews, {});
    expect(rows).toHaveLength(1);
    expect(state.rpc).toHaveBeenCalledWith("has_role", { _user_id: "admin-test", _role: "admin" });
    expect(state.from).toHaveBeenCalledWith("news_articles");
  });
});
