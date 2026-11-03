import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Menu, RotateCw, ShieldCheck, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, useIsAdmin } from "@/lib/auth";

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
        {showAdmin && (
          <Button
            asChild
            variant={mobile ? "outline" : "ghost"}
            className={mobile ? "col-span-2" : undefined}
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
        <Button asChild variant={mobile ? "outline" : "ghost"}>
          <Link to="/dashboard" onClick={() => setOpen(false)}>
            <User className="h-4 w-4" />
            Mon espace
          </Link>
        </Button>
        <Button variant="outline" onClick={signOut}>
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
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 xl:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
              activeProps={{ className: "bg-secondary text-primary" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 xl:flex">{actions(false)}</div>
        <button
          className="rounded-full p-2 xl:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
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
