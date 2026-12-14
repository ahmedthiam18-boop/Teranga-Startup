import { useEffect, useLayoutEffect, useRef, useState, type ReactElement } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  ChevronDown,
  Compass,
  LogOut,
  Menu,
  RotateCw,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Logo } from "./Logo";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, useIsAdmin } from "@/lib/auth";
import { useUnreadNotifications } from "@/lib/use-notifications";

/** Show the admin link only once the role check has positively confirmed admin. */
export function shouldShowAdminLink(
  signedIn: boolean,
  isAdmin: boolean | undefined,
  roleError = false,
) {
  return signedIn && isAdmin === true && !roleError;
}

/** Public primary navigation. Startups/Investisseur stay reachable by URL but are hidden while demo-only. */
export const NAV = [
  { to: "/opportunites", label: "Opportunités" },
  { to: "/ecosysteme", label: "Écosystème" },
  { to: "/actualites", label: "Actualités" },
  { to: "/a-propos", label: "À propos" },
  { to: "/nos-offres", label: "Nos offres" },
] as const;

export const LEARN_NAV = [
  { to: "/formations", label: "Formations" },
  { to: "/ressources", label: "Ressources" },
] as const;

export const MY_SPACE_NAV = [
  { to: "/dashboard", label: "Tableau de bord" },
  { to: "/profil", label: "Profil" },
  { to: "/mes-candidatures", label: "Candidatures" },
  { to: "/favoris", label: "Favoris" },
  { to: "/notifications", label: "Notifications" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const { session, loading } = useAuth();
  const admin = useIsAdmin();
  const unread = useUnreadNotifications().data ?? 0;
  const showAdmin = shouldShowAdminLink(!!session && !loading, admin.data, admin.isError);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuTop, setMenuTop] = useState(0);

  // Close the mobile menu on route change.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock page scroll while the mobile menu is open; restore exact styles and position.
  useLayoutEffect(() => {
    if (!open) return;
    const el = menuRef.current;
    if (el) setMenuTop(Math.max(0, el.getBoundingClientRect().top));
    const html = document.documentElement;
    const scrollY = window.scrollY;
    const prev = { html: html.style.overflow, overscroll: html.style.overscrollBehavior };
    // Only the root element: hiding body overflow too would make body the scroller and break the sticky header.
    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      html.style.overflow = prev.html;
      html.style.overscrollBehavior = prev.overscroll;
      if (window.scrollY !== scrollY) window.scrollTo(0, scrollY);
    };
  }, [open]);

  async function signOut() {
    setOpen(false);
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/connexion", replace: true });
  }

  const actionTooltip = (mobile: boolean, label: string, action: ReactElement) =>
    mobile ? (
      action
    ) : (
      <Tooltip>
        <TooltipTrigger asChild>{action}</TooltipTrigger>
        <TooltipContent side="bottom">{label}</TooltipContent>
      </Tooltip>
    );

  const actions = (mobile: boolean) =>
    loading ? (
      <div className="h-9" />
    ) : session ? (
      <>
        {admin.isError && (
          <Button
            variant="ghost"
            size="icon"
            title="Permissions indisponibles — réessayer"
            aria-label="Réessayer la vérification des permissions"
            disabled={admin.isFetching}
            onClick={() => void admin.refetch()}
          >
            <RotateCw className="h-4 w-4" />
          </Button>
        )}
        {showAdmin &&
          !mobile &&
          actionTooltip(
            false,
            "Administration",
            <Button asChild variant="ghost" size="icon">
              <Link
                to="/growth"
                search={{ view: "overview" }}
                onClick={() => setOpen(false)}
                aria-label="Administration"
                title="Administration"
              >
                <ShieldCheck className="h-4 w-4" />
                <span className="sr-only">Administration</span>
              </Link>
            </Button>,
          )}
        {actionTooltip(
          mobile,
          "Notifications",
          <Button asChild variant={mobile ? "outline" : "ghost"} size={mobile ? "default" : "icon"}>
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              aria-label={unread ? `Notifications, ${unread} non lue(s)` : "Notifications"}
              title="Notifications"
              className="relative"
            >
              <Bell className="h-4 w-4" />
              {mobile && "Mes alertes"}
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-sunset px-1 text-center text-[10px] font-bold leading-5 text-primary-foreground">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Link>
          </Button>,
        )}
        {mobile ? null : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Mon espace" title="Mon espace">
                <User className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {MY_SPACE_NAV.map((n) => (
                <DropdownMenuItem key={n.to} asChild>
                  <Link to={n.to}>{n.label}</Link>
                </DropdownMenuItem>
              ))}
              {showAdmin && (
                <DropdownMenuItem asChild>
                  <Link to="/admin-offres">Gestion commerciale</Link>
                </DropdownMenuItem>
              )}
              {showAdmin && (
                <DropdownMenuItem asChild>
                  <Link to="/admin-insights">TERANGA INSIGHTS</Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {actionTooltip(
          mobile,
          "Déconnexion",
          <Button
            variant="outline"
            size={mobile ? "default" : "icon"}
            aria-label="Déconnexion"
            title="Déconnexion"
            onClick={signOut}
          >
            <LogOut className="h-4 w-4" />
            {mobile && "Déconnexion"}
          </Button>,
        )}
      </>
    ) : (
      <>
        <Button
          asChild
          variant={mobile ? "outline" : "ghost"}
          className={mobile ? undefined : "px-1"}
        >
          <Link to="/connexion" search={{}} onClick={() => setOpen(false)}>
            Se connecter
          </Link>
        </Button>
        <Button asChild className={mobile ? undefined : "px-2"}>
          <Link to="/inscription" onClick={() => setOpen(false)}>
            Créer un compte
          </Link>
        </Button>
      </>
    );

  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur-lg">
      <div className="container-page grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center justify-between gap-4 py-2 lg:flex lg:flex-wrap lg:gap-2 lg:px-4 xl:flex-nowrap xl:gap-4 xl:max-w-[96rem] 2xl:px-8">
        <div className="min-w-0 [&>a>img]:h-12 min-[420px]:[&>a>img]:h-[50px] lg:shrink-0 lg:[&>a>span:last-child]:sr-only xl:[&>a>span:last-child]:not-sr-only xl:[&>a]:gap-2 xl:[&>a>span:first-child]:h-8 xl:[&>a>span:first-child]:w-8 xl:[&>a>span:last-child]:text-base 2xl:[&>a]:gap-2.5 2xl:[&>a>span:first-child]:h-9 2xl:[&>a>span:first-child]:w-9 2xl:[&>a>span:last-child]:text-lg">
          <Logo />
        </div>
        <nav className="hidden shrink-0 flex-nowrap items-center gap-0.5 lg:flex xl:gap-1">
          {NAV.slice(0, 1).map((n: { to: string; label: string }) => (
            <Link
              key={n.to}
              to={n.to}
              className="whitespace-nowrap rounded-full px-2 py-2 text-sm xl:px-3 font-medium text-muted-foreground transition hover:text-primary"
              activeProps={{ className: "bg-secondary text-primary" }}
            >
              {n.label}
            </Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-2 text-sm xl:px-3 font-medium text-muted-foreground transition hover:text-primary">
              Apprendre <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {LEARN_NAV.map((n) => (
                <DropdownMenuItem key={n.to} asChild>
                  <Link to={n.to}>{n.label}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {NAV.slice(1).map((n: { to: string; label: string }) => (
            <Link
              key={n.to}
              to={n.to}
              className={`whitespace-nowrap rounded-full py-2 text-sm font-medium text-muted-foreground transition hover:text-primary ${n.to === "/nos-offres" ? "px-0.5 xl:px-0.5" : "px-2 xl:px-3"}`}
              activeProps={{ className: "bg-secondary text-primary" }}
            >
              {n.label}
            </Link>
          ))}
          <Button asChild size="sm" variant="outline" className="ml-1 rounded-full">
            <Link to="/diagnostic">
              <Compass className="h-4 w-4" />
              Faire mon diagnostic
            </Link>
          </Button>
        </nav>
        <div className="hidden shrink-0 flex-nowrap items-center gap-1 whitespace-nowrap lg:flex xl:gap-2">
          <TooltipProvider delayDuration={200}>{actions(false)}</TooltipProvider>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
      </div>
      {showAdmin && (
        <div className="container-page border-t py-2 lg:hidden">
          <Button asChild variant="ghost" className="w-full justify-start">
            <Link
              to="/growth"
              search={{ view: "overview" }}
              onClick={() => setOpen(false)}
              title="TERANGA GROWTH AI"
            >
              <ShieldCheck className="h-4 w-4" />
              Administration
            </Link>
          </Button>
          <Button asChild variant="ghost" className="w-full justify-start">
            <Link to="/admin-offres" onClick={() => setOpen(false)}>
              Gestion commerciale
            </Link>
          </Button>
          <Button asChild variant="ghost" className="w-full justify-start">
            <Link to="/admin-insights" onClick={() => setOpen(false)}>
              TERANGA INSIGHTS
            </Link>
          </Button>
        </div>
      )}
      {open && (
        <div
          ref={menuRef}
          id="mobile-menu"
          className="absolute inset-x-0 top-full overflow-y-auto overscroll-contain border-t border-b bg-background shadow-lg lg:hidden"
          style={{
            maxHeight: `calc(100dvh - ${menuTop}px - env(safe-area-inset-bottom) - var(--bottom-nav-offset, 0px))`,
            WebkitOverflowScrolling: "touch",
            paddingBottom: "env(safe-area-inset-bottom)",
          }}
        >
          <nav className="container-page flex flex-col gap-1 py-4">
            <Button asChild className="mb-2 justify-start">
              <Link to="/diagnostic" onClick={() => setOpen(false)}>
                <Compass className="h-4 w-4" />
                Faire mon diagnostic
              </Link>
            </Button>
            {NAV.slice(0, 1).map((n: { to: string; label: string }) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 font-medium"
                activeProps={{ className: "bg-secondary text-primary" }}
              >
                {n.label}
              </Link>
            ))}
            <p className="px-3 pt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Apprendre
            </p>
            {LEARN_NAV.map((n: { to: string; label: string }) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 font-medium"
                activeProps={{ className: "bg-secondary text-primary" }}
              >
                {n.label}
              </Link>
            ))}
            {NAV.slice(1).map((n: { to: string; label: string }) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 font-medium"
                activeProps={{ className: "bg-secondary text-primary" }}
              >
                {n.label}
              </Link>
            ))}
            {session && !loading && (
              <>
                <p className="px-3 pt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Mon espace
                </p>
                {MY_SPACE_NAV.map((n: { to: string; label: string }) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-2.5 font-medium"
                    activeProps={{ className: "bg-secondary text-primary" }}
                  >
                    {n.label}
                  </Link>
                ))}
              </>
            )}
            <div className="mt-3 grid grid-cols-2 gap-2">{actions(true)}</div>
          </nav>
        </div>
      )}
    </header>
  );
}
