import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ context: { userId: "owner", supabase: { from: vi.fn() } } }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate = (input: unknown) => input;
    const builder = {
      middleware: () => builder,
      inputValidator: (fn: typeof validate) => {
        validate = fn;
        return builder;
      },
      handler:
        (fn: (input: { context: typeof mocks.context; data: unknown }) => unknown) =>
        (input?: { data: unknown }) =>
          Promise.resolve().then(() =>
            fn({ context: mocks.context, data: input ? validate(input.data) : undefined }),
          ),
    };
    return builder;
  },
}));
import { changeMyFavorite, getMyFavorites } from "@/lib/favorites.functions";
function builder(response: unknown) {
  const query: Record<string, unknown> = {
    then: (resolve: (value: unknown) => unknown) => Promise.resolve(response).then(resolve),
  };
  for (const method of [
    "select",
    "eq",
    "in",
    "order",
    "returns",
    "maybeSingle",
    "insert",
    "delete",
  ])
    query[method] = vi.fn(() => query);
  return query;
}
const id = "11111111-1111-4111-8111-111111111111";
beforeEach(() => mocks.context.supabase.from.mockReset());
describe("Private favorites", () => {
  it("rejects demo ids before database access", async () => {
    await expect(
      changeMyFavorite({ data: { opportunityId: "demo-1", saved: true } }),
    ).rejects.toThrow();
    expect(mocks.context.supabase.from).not.toHaveBeenCalled();
  });
  it("reads only the authenticated owner's favorites", async () => {
    const query = builder({ data: [], error: null });
    mocks.context.supabase.from.mockReturnValue(query);
    expect(await getMyFavorites()).toEqual({ ids: [], items: [] });
    expect(query["eq"]).toHaveBeenCalledWith("user_id", "owner");
  });
  it("refuses an unpublished opportunity", async () => {
    mocks.context.supabase.from.mockReturnValue(builder({ data: null, error: null }));
    await expect(changeMyFavorite({ data: { opportunityId: id, saved: true } })).rejects.toThrow(
      "plus publiée",
    );
    expect(mocks.context.supabase.from).toHaveBeenCalledTimes(1);
  });
  it("inserts the verified owner's id, not client supplied ownership", async () => {
    const published = builder({ data: { id }, error: null });
    const insert = builder({ error: null });
    mocks.context.supabase.from.mockReturnValueOnce(published).mockReturnValueOnce(insert);
    await changeMyFavorite({ data: { opportunityId: id, saved: true } });
    expect(published["eq"]).toHaveBeenCalledWith("status", "published");
    expect(insert["insert"]).toHaveBeenCalledWith({ user_id: "owner", opportunity_id: id });
  });
  it("deletes only the owner's selected favorite", async () => {
    const query = builder({ error: null });
    mocks.context.supabase.from.mockReturnValue(query);
    await changeMyFavorite({ data: { opportunityId: id, saved: false } });
    expect(query["eq"]).toHaveBeenCalledWith("user_id", "owner");
    expect(query["eq"]).toHaveBeenCalledWith("opportunity_id", id);
  });
});
