import { describe, expect, it } from "vitest";
import {
  BOTTOM_NAV_ITEMS,
  isBottomNavHiddenPath,
  isBottomNavItemActive,
  isStandaloneDisplay,
} from "@/lib/standalone-nav";

const win = (standalone: boolean, ios?: boolean) =>
  ({
    matchMedia: () => ({ matches: standalone }),
    navigator: ios === undefined ? {} : { standalone: ios },
  }) as unknown as Window;

const item = (key: string) => BOTTOM_NAV_ITEMS.find((i) => i.key === key)!;

describe("installed-app bottom navigation", () => {
  it("is shown only when the app runs installed", () => {
    expect(isStandaloneDisplay(win(false))).toBe(false);
    expect(isStandaloneDisplay(win(true))).toBe(true);
    expect(isStandaloneDisplay(win(false, true))).toBe(true);
    expect(isStandaloneDisplay(win(false, false))).toBe(false);
  });

  it("offers at most five existing destinations", () => {
    expect(BOTTOM_NAV_ITEMS.map((i) => i.to)).toEqual([
      "/",
      "/opportunites",
      "/formations",
      "/favoris",
      "/dashboard",
    ]);
  });

  it("stays out of administration", () => {
    for (const p of ["/admin", "/admin-offres", "/admin-insights", "/admin-actualites", "/growth"])
      expect(isBottomNavHiddenPath(p)).toBe(true);
    for (const p of ["/", "/opportunites", "/formations", "/favoris", "/dashboard", "/profil"])
      expect(isBottomNavHiddenPath(p)).toBe(false);
  });

  it("marks the right destination active, deep links included", () => {
    expect(isBottomNavItemActive(item("home"), "/")).toBe(true);
    expect(isBottomNavItemActive(item("home"), "/opportunites")).toBe(false);
    expect(isBottomNavItemActive(item("opportunities"), "/opportunites/abc")).toBe(true);
    expect(
      isBottomNavItemActive(item("learn"), "/formations/marketing-digital-reseaux-sociaux"),
    ).toBe(true);
    expect(isBottomNavItemActive(item("learn"), "/ressources")).toBe(true);
    expect(isBottomNavItemActive(item("space"), "/mes-candidatures/1")).toBe(true);
    expect(isBottomNavItemActive(item("favorites"), "/dashboard")).toBe(false);
  });
});
