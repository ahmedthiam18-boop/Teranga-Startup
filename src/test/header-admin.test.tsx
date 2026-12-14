import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  signedIn: true,
  loading: false,
  admin: undefined as boolean | undefined,
  error: false,
}));
vi.mock("@/lib/auth", () => ({
  useAuth: () => ({
    session: auth.signedIn ? { user: { id: "confirmed-user" } } : null,
    loading: auth.loading,
  }),
  useIsAdmin: () => ({
    data: auth.admin,
    isError: auth.error,
    isFetching: false,
    refetch: vi.fn(),
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signOut: vi.fn() } } }));
vi.mock("@tanstack/react-router", () => ({
  useRouterState: () => "/",
  useNavigate: () => vi.fn(),
  Link: ({
    to,
    children,
    onClick,
    title,
  }: {
    to: string;
    children: ReactNode;
    onClick?: () => void;
    title?: string;
  }) => (
    <a
      href={to}
      onClick={(event) => {
        event.preventDefault();
        onClick?.();
      }}
      title={title}
    >
      {children}
    </a>
  ),
}));
import { Header } from "@/components/teranga/Header";

function renderHeader() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <Header />
    </QueryClientProvider>,
  );
}
afterEach(() => {
  cleanup();
  Object.assign(auth, { signedIn: true, loading: false, admin: undefined, error: false });
});
describe("Header administrator affordance", () => {
  it("offers Growth to a confirmed admin before and after opening the menu", () => {
    auth.admin = true;
    renderHeader();
    expect(
      screen
        .getAllByRole("link", { name: /^Administration$/ })
        .every((link) => link.getAttribute("href") === "/growth"),
    ).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getAllByRole("link", { name: /^Administration$/ }).length).toBeGreaterThan(0);
    const link = screen.getAllByRole("link", { name: /^Administration$/ })[0];
    if (!link) throw new Error("Administration link missing");
    fireEvent.click(link);
    expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  });
  it.each([
    { admin: false, signedIn: true, loading: false, error: false },
    { admin: undefined, signedIn: true, loading: false, error: false },
    { admin: true, signedIn: false, loading: false, error: false },
    { admin: true, signedIn: true, loading: true, error: false },
    { admin: true, signedIn: true, loading: false, error: true },
  ])("does not expose Administration without current confirmation: %j", (state) => {
    Object.assign(auth, state);
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.queryAllByRole("link", { name: /^Administration$/ })).toHaveLength(0);
  });
  it("updates the actual Header when the role check resolves", () => {
    const view = renderHeader();
    expect(screen.queryAllByRole("link", { name: /^Administration$/ })).toHaveLength(0);
    auth.admin = true;
    view.rerender(
      <QueryClientProvider client={new QueryClient()}>
        <Header />
      </QueryClientProvider>,
    );
    expect(screen.getAllByRole("link", { name: /^Administration$/ }).length).toBeGreaterThan(0);
  });
});
