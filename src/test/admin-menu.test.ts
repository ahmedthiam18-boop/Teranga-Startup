import { describe, expect, it } from "vitest";
import { shouldShowAdminLink } from "@/components/teranga/Header";
import { canTransition } from "@/lib/growth/schema";

describe("Administration link", () => {
  it("is shown to a signed-in admin", () => expect(shouldShowAdminLink(true, true)).toBe(true));
  it("is hidden from signed-in non-admins", () =>
    expect(shouldShowAdminLink(true, false)).toBe(false));
  it("is hidden while the role check is loading", () =>
    expect(shouldShowAdminLink(true, undefined)).toBe(false));
  it("is hidden from visitors", () => expect(shouldShowAdminLink(false, true)).toBe(false));
  it("hides a previously confirmed link when permission verification fails", () =>
    expect(shouldShowAdminLink(true, true, true)).toBe(false));
});

describe("Approval invalidation", () => {
  it("an approved proposal can only go back to draft, never straight to executed", () => {
    expect(canTransition("approved", "draft")).toBe(true);
    expect(canTransition("approved", "executed", true)).toBe(false);
    expect(canTransition("approved", "pending")).toBe(false);
  });
});
