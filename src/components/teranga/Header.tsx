import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, LogOut, Menu, RotateCw, ShieldCheck, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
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
        {showAdmin && !mobile && (
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="gap-1.5 px-1.5 2xl:h-9 2xl:gap-2 2xl:px-4"
          >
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
        )}
        <Button asChild variant={mobile ? "outline" : "ghost"} size={mobile ? "default" : "icon"}>
          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            aria-label={unread ? `Mes alertes, ${unread} non lue(s)` : "Mes alertes"}
            title="Mes alertes"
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
        </Button>
        <Button
          asChild
          variant={mobile ? "outline" : "ghost"}
          size={mobile ? "default" : "sm"}
          className={mobile ? undefined : "gap-1.5 px-2 2xl:h-9 2xl:gap-2 2xl:px-4"}
        >
          <Link to="/dashboard" onClick={() => setOpen(false)}>
            <User className="h-4 w-4" />
            Mon espace
          </Link>
        </Button>
        <Button
          variant="outline"
          size={mobile ? "default" : "sm"}
          className={mobile ? undefined : "gap-1.5 px-2 2xl:h-9 2xl:gap-2 2xl:px-4"}
          onClick={signOut}
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </Button>
      </>
    ) : (
      <>
        <Button asChild variant={mobile ? "outline" : "ghost"}>
          <Link to="/connexion" search={{}} onClick={() => setOpen(false)}>
            Se connecter
          </Link>
        </Button>
        <Button asChild>
          <Link to="/inscription" onClick={() => setOpen(false)}>
            Créer un compte
          </Link>
        </Button>
      </>
    );

  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur-lg">
      <div className="container-page grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center justify-between gap-4 py-2 xl:flex xl:flex-nowrap xl:max-w-[96rem] xl:gap-1.5 xl:px-4 2xl:gap-4 2xl:px-8">
        <div className="min-w-0 xl:shrink-0 xl:[&>a]:gap-2 xl:[&>a>span:first-child]:h-8 xl:[&>a>span:first-child]:w-8 xl:[&>a>span:last-child]:text-base 2xl:[&>a]:gap-2.5 2xl:[&>a>span:first-child]:h-9 2xl:[&>a>span:first-child]:w-9 2xl:[&>a>span:last-child]:text-lg">
          <Logo />
        </div>
        <nav className="hidden shrink-0 flex-nowrap items-center xl:flex 2xl:gap-1">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="whitespace-nowrap rounded-full px-1.5 py-2 text-[13px] font-medium text-muted-foreground transition hover:text-primary 2xl:px-3 2xl:text-sm"
              activeProps={{ className: "bg-secondary text-primary" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden shrink-0 flex-nowrap items-center gap-0.5 whitespace-nowrap xl:flex 2xl:gap-2">
          {actions(false)}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 xl:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
      </div>
      {showAdmin && (
        <div className="container-page border-t py-2 xl:hidden">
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
        <div className="border-t bg-background xl:hidden">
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
