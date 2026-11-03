import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  checkRole: vi.fn(),
  session: { user: { id: "admin-user" } } as { user: { id: string } } | null,
  authCallback: undefined as undefined | ((event: string, session: unknown) => void),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mocks.checkRole }));
vi.mock("@/lib/admin-role.functions", () => ({ getMyAdminRole: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: mocks.session } }),
      onAuthStateChange: (callback: typeof mocks.authCallback) => {
        mocks.authCallback = callback;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
    },
  },
}));

import { AuthProvider, useIsAdmin } from "@/lib/auth";

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } });
  function wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
    );
  }
  return renderHook(() => useIsAdmin(), { wrapper });
}

beforeEach(() => {
  mocks.checkRole.mockReset();
  mocks.session = { user: { id: "admin-user" } };
});
afterEach(cleanup);

describe("Authenticated admin permission detection", () => {
  it("confirms admin only after the authenticated role response", async () => {
    mocks.checkRole.mockResolvedValue({ userId: "admin-user", isAdmin: true });
    const { result } = setup();
    expect(result.current.data).toBeUndefined();
    await waitFor(() => expect(result.current.data).toBe(true));
  });
  it("retries a transient failure instead of storing false", async () => {
    mocks.checkRole
      .mockRejectedValueOnce(new Error("temporary"))
      .mockResolvedValue({ userId: "admin-user", isAdmin: true });
    const { result } = setup();
    await waitFor(() => expect(result.current.data).toBe(true));
    expect(mocks.checkRole).toHaveBeenCalledTimes(2);
  });
  it("keeps errors distinct from a confirmed non-admin and allows retry", async () => {
    mocks.checkRole.mockRejectedValue(new Error("unavailable"));
    const { result } = setup();
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.data).toBeUndefined();
    mocks.checkRole.mockResolvedValue({ userId: "admin-user", isAdmin: true });
    await act(async () => {
      await result.current.refetch();
    });
    await waitFor(() => expect(result.current.data).toBe(true));
  });
  it("does not reuse admin permissions for a different session", async () => {
    mocks.checkRole.mockResolvedValue({ userId: "admin-user", isAdmin: true });
    const { result } = setup();
    await waitFor(() => expect(result.current.data).toBe(true));
    mocks.checkRole.mockResolvedValue({ userId: "other-user", isAdmin: false });
    act(() => mocks.authCallback?.("SIGNED_IN", { user: { id: "other-user" } }));
    await waitFor(() => expect(result.current.data).toBe(false));
  });
  it("rejects a role response for another identity", async () => {
    mocks.checkRole.mockResolvedValue({ userId: "other-user", isAdmin: true });
    const { result } = setup();
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.data).toBeUndefined();
  });
  it("does not check roles for visitors", async () => {
    mocks.session = null;
    const { result } = setup();
    await act(async () => {});
    expect(result.current.data).toBeUndefined();
    expect(mocks.checkRole).not.toHaveBeenCalled();
  });
});
