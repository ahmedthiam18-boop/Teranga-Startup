import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCourseProgress } from "@/hooks/use-course-progress";

const state = vi.hoisted(() => ({
  userId: null as string | null,
  saved: [] as string[],
  mutate: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({
  useAuth: () => ({
    session: state.userId ? { user: { id: state.userId } } : null,
    loading: false,
  }),
}));
vi.mock("@tanstack/react-query", () => ({
  useQuery: () => ({ data: state.saved, isLoading: false, isError: false }),
  useMutation: () => ({ mutate: state.mutate, isError: false }),
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/learning-progress.functions", () => ({
  getMyCourseProgress: vi.fn(),
  markMyLessonDone: vi.fn(),
}));

beforeEach(() => {
  state.userId = null;
  state.saved = [];
  state.mutate.mockClear();
});
const useProgress = () =>
  useCourseProgress("de-lidee-au-projet-entrepreneurial", ["a", "b"]);

describe("course progress session isolation (mocked identities)", () => {
  it("keeps visitor completion local and clears it when signing in", () => {
    const { result, rerender } = renderHook(useProgress);
    act(() => result.current.markDone("b"));
    expect(result.current.completed).toEqual(["b"]);
    expect(state.mutate).not.toHaveBeenCalled();
    state.userId = "account-A";
    state.saved = ["a"];
    rerender();
    expect(result.current.completed).toEqual(["a"]);
  });
  it("does not carry optimistic completion from A to B or back to A", () => {
    state.userId = "account-A";
    const { result, rerender } = renderHook(useProgress);
    act(() => result.current.markDone("b"));
    expect(result.current.completed).toEqual(["b"]);
    expect(state.mutate).toHaveBeenCalledWith("b");
    state.userId = "account-B";
    state.saved = ["a"];
    rerender();
    expect(result.current.completed).toEqual(["a"]);
    state.userId = "account-A";
    state.saved = [];
    rerender();
    expect(result.current.completed).toEqual([]);
  });
  it("clears optimistic completion on sign out", () => {
    state.userId = "account-A";
    const { result, rerender } = renderHook(useProgress);
    act(() => result.current.markDone("b"));
    state.userId = null;
    rerender();
    expect(result.current.completed).toEqual([]);
    expect(result.current.synced).toBe(false);
  });
});