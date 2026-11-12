import { useState, type ReactElement } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, LogOut, Menu, RotateCw, ShieldCheck, User, X } from "lucide-react";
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

export const NAV = [
  { to: "/", label: "Accueil" },
  { to: "/opportunites", label: "Opportunités" },
  { to: "/startups", label: "Startups" },
  { to: "/formations", label: "Formations" },
  { to: "/ressources", label: "Ressources" },
  { to: "/ecosysteme", label: "Écosystème" },
  { to: "/actualites", label: "Actualités" },
  { to: "/a-propos", label: "À propos" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const { session, loading } = useAuth();
  const admin = useIsAdmin();
  const unread = useUnreadNotifications().data ?? 0;
  const showAdmin = shouldShowAdminLink(!!session && !loading, admin.data, admin.isError);
  const navigate = useNavigate();
  const qc = useQueryClient();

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
        {actionTooltip(
          mobile,
          "Mon espace",
          <Button asChild variant={mobile ? "outline" : "ghost"} size={mobile ? "default" : "icon"}>
            <Link
              to="/dashboard"
              aria-label="Mon espace"
              title="Mon espace"
              onClick={() => setOpen(false)}
            >
              <User className="h-4 w-4" />
              {mobile && "Mon espace"}
            </Link>
          </Button>,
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
          className={mobile ? undefined : "px-2"}
        >
          <Link to="/connexion" search={{}} onClick={() => setOpen(false)}>
            Se connecter
          </Link>
        </Button>
        <Button asChild className={mobile ? undefined : "px-3"}>
          <Link to="/inscription" onClick={() => setOpen(false)}>
            Créer un compte
          </Link>
        </Button>
      </>
    );

  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur-lg">
      <div className="container-page grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center justify-between gap-4 py-2 lg:flex lg:flex-nowrap lg:gap-2 lg:px-4 xl:gap-4 xl:max-w-[96rem] 2xl:px-8">
        <div className="min-w-0 lg:shrink-0 lg:[&>a>span:last-child]:sr-only xl:[&>a>span:last-child]:not-sr-only xl:[&>a]:gap-2 xl:[&>a>span:first-child]:h-8 xl:[&>a>span:first-child]:w-8 xl:[&>a>span:last-child]:text-base 2xl:[&>a]:gap-2.5 2xl:[&>a>span:first-child]:h-9 2xl:[&>a>span:first-child]:w-9 2xl:[&>a>span:last-child]:text-lg">
          <Logo />
        </div>
        <nav className="hidden shrink-0 flex-nowrap items-center gap-0.5 lg:flex xl:gap-1">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="whitespace-nowrap rounded-full px-2 py-2 text-sm xl:px-3 font-medium text-muted-foreground transition hover:text-primary"
              activeProps={{ className: "bg-secondary text-primary" }}
            >
              {n.label}
            </Link>
          ))}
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
        </div>
      )}
      {open && (
        <div className="border-t bg-background lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-4">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                activeOptions={{ exact: n.to === "/" }}
                className="rounded-xl px-3 py-2.5 font-medium"
                activeProps={{ className: "bg-secondary text-primary" }}
              >
                {n.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2">{actions(true)}</div>
          </nav>
        </div>
      )}
    </header>
  );
}
