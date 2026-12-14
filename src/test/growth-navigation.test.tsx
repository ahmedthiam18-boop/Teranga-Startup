import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

const role = vi.hoisted(() => ({ data: true as boolean | undefined, isPending: false }));
vi.mock("@/lib/auth", () => ({ useIsAdmin: () => role }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => vi.fn() }));
vi.mock("@/lib/growth/functions", () => ({
  getGrowth: vi.fn(),
  growthAction: vi.fn(),
  getGrowthApprovedText: vi.fn(),
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({}),
  useQuery: () => ({
    data: { tasks: [], calendar: [], approvals: [], audit: [], counts: null },
    isPending: false,
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  useSearch: () => ({ view: "overview" }),
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));
vi.mock("@/components/growth/ProposalEditor", () => ({ ProposalEditor: () => null }));
vi.mock("@/components/growth/Acquisition", () => ({
  AcquisitionGenerator: () => null,
  AcquisitionProfile: () => null,
  WeeklyCalendar: () => null,
  AcquisitionPerformance: () => null,
}));
vi.mock("@/components/growth/Studio", () => ({ Studio: () => null }));
vi.mock("@/components/growth/MediaLibrary", () => ({
  MediaLibrary: () => null,
  CentralMediaLibrary: () => null,
}));
vi.mock("@/components/growth/ChannelPreview", () => ({ ChannelPreview: () => null }));
import { GrowthWorkspace } from "@/components/growth/Workspace";

afterEach(() => {
  cleanup();
  Object.assign(role, { data: true, isPending: false });
});
describe("Administration directory navigation permissions", () => {
  it("offers the existing directory route to a confirmed admin", () => {
    render(<GrowthWorkspace />);
    expect(screen.getByRole("link", { name: "Gestion de l’annuaire" })).toHaveAttribute(
      "href",
      "/admin-annuaire",
    );
  });
  it.each([false, undefined])(
    "does not expose directory management without admin confirmation: %s",
    (data) => {
      role.data = data;
      render(<GrowthWorkspace />);
      expect(screen.queryByRole("link", { name: "Gestion de l’annuaire" })).toBeNull();
    },
  );
  it("does not expose directory management while checking permissions", () => {
    role.isPending = true;
    render(<GrowthWorkspace />);
    expect(screen.queryByRole("link", { name: "Gestion de l’annuaire" })).toBeNull();
  });
});
