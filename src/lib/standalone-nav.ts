/** Bottom navigation shown only when the app runs installed (standalone) on phones and tablets. */

export const BOTTOM_NAV_MAX_WIDTH_QUERY = "(max-width: 1023.98px)";
export const STANDALONE_QUERY = "(display-mode: standalone)";

/** Destinations reuse existing routes only; private ones keep their own sign-in guard. */
export const BOTTOM_NAV_ITEMS: readonly {
  key: "home" | "opportunities" | "learn" | "favorites" | "space";
  to: "/" | "/opportunites" | "/formations" | "/favoris" | "/dashboard";
  label: string;
  /** Shorter visible text when the full label cannot fit on a 320px screen. */
  short?: string;
  match: readonly string[];
}[] = [
  { key: "home", to: "/", label: "Accueil", match: [] },
  { key: "opportunities", to: "/opportunites", label: "Opportunités", match: ["/opportunites"] },
  { key: "learn", to: "/formations", label: "Apprendre", match: ["/formations", "/ressources"] },
  { key: "favorites", to: "/favoris", label: "Favoris", match: ["/favoris"] },
  {
    key: "space",
    to: "/dashboard",
    label: "Mon espace",
    short: "Espace",
    match: ["/dashboard", "/profil", "/mes-candidatures", "/notifications", "/diagnostic-rapport"],
  },
];

export type BottomNavItem = (typeof BOTTOM_NAV_ITEMS)[number];

const ADMIN_PREFIXES = ["/admin", "/growth"] as const;

/** Administration keeps its own navigation: the bar is not shown there. */
export function isBottomNavHiddenPath(pathname: string): boolean {
  return ADMIN_PREFIXES.some((p) => pathname === p || pathname.startsWith(p));
}

export function isBottomNavItemActive(item: BottomNavItem, pathname: string): boolean {
  if (item.key === "home") return pathname === "/";
  return item.match.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Installed-app detection: standard display mode, plus the iOS-only navigator.standalone flag. */
export function isStandaloneDisplay(
  win: Pick<Window, "matchMedia" | "navigator"> | undefined = typeof window === "undefined"
    ? undefined
    : window,
): boolean {
  if (!win) return false;
  const nav = win.navigator as Navigator & { standalone?: boolean };
  return win.matchMedia?.(STANDALONE_QUERY).matches === true || nav.standalone === true;
}

export function isEditableElement(el: Element | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable || el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLSelectElement) return false;
  if (el instanceof HTMLInputElement) {
    return !["button", "checkbox", "radio", "submit", "reset", "file", "range", "color"].includes(
      el.type,
    );
  }
  return false;
}
