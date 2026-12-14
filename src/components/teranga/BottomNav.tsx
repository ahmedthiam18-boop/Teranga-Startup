import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Briefcase, GraduationCap, Heart, Home, User, type LucideIcon } from "lucide-react";
import {
  BOTTOM_NAV_ITEMS,
  BOTTOM_NAV_MAX_WIDTH_QUERY,
  STANDALONE_QUERY,
  isBottomNavHiddenPath,
  isBottomNavItemActive,
  isEditableElement,
  isStandaloneDisplay,
  type BottomNavItem,
} from "@/lib/standalone-nav";

const ICONS: Record<BottomNavItem["key"], LucideIcon> = {
  home: Home,
  opportunities: Briefcase,
  learn: GraduationCap,
  favorites: Heart,
  space: User,
};

/**
 * Fixed bottom navigation for the installed app (standalone) on phones and tablets.
 * Never rendered in a regular browser tab, on desktop widths or in administration.
 */
export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [installed, setInstalled] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia(STANDALONE_QUERY);
    const narrow = window.matchMedia(BOTTOM_NAV_MAX_WIDTH_QUERY);
    const update = () => setInstalled(isStandaloneDisplay() && narrow.matches);
    update();
    standalone.addEventListener("change", update);
    narrow.addEventListener("change", update);
    return () => {
      standalone.removeEventListener("change", update);
      narrow.removeEventListener("change", update);
    };
  }, []);

  const enabled = installed && !isBottomNavHiddenPath(pathname);

  // Reserve room under the page content and lift floating controls while the bar exists.
  useEffect(() => {
    const html = document.documentElement;
    if (!enabled) return;
    html.setAttribute("data-bottom-nav", "");
    return () => html.removeAttribute("data-bottom-nav");
  }, [enabled]);

  // Step aside while the on-screen keyboard is in use.
  useEffect(() => {
    if (!enabled) return;
    const vv = window.visualViewport;
    const update = () => {
      const keyboard = vv ? window.innerHeight - vv.height > 150 : false;
      setTyping(keyboard || isEditableElement(document.activeElement));
    };
    update();
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    vv?.addEventListener("resize", update);
    return () => {
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
      vv?.removeEventListener("resize", update);
      setTyping(false);
    };
  }, [enabled]);

  if (!enabled || typing) return null;

  return (
    <nav
      aria-label="Navigation principale de l’application"
      data-testid="bottom-nav"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/15 bg-background/95 font-sans shadow-[0_-4px_16px_rgba(0,56,34,0.08)] backdrop-blur-md print:hidden"
      style={{
        paddingBottom: "env(safe-area-inset-bottom)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      }}
    >
      <ul className="mx-auto grid h-[4.25rem] max-w-xl grid-cols-[1fr_1.3fr_1fr_1fr_1fr]">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.key];
          const active = isBottomNavItemActive(item, pathname);
          return (
            <li key={item.key} className="min-w-0">
              <Link
                to={item.to}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-full min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 pb-2 text-[10px] leading-tight transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E94E1B] min-[380px]:text-[11px] ${
                  active ? "font-semibold text-primary" : "font-medium text-muted-foreground"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-4 top-0 h-[3px] rounded-b-full ${active ? "bg-[#F7BE2D]" : "bg-transparent"}`}
                />
                <Icon
                  className="h-5 w-5 shrink-0"
                  strokeWidth={active ? 2.4 : 2}
                  aria-hidden="true"
                />
                <span className="max-w-full truncate">{item.short ?? item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
