import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";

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
  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur-lg">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 xl:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
              activeProps={{ className: "bg-secondary text-primary" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 xl:flex">
          <Button asChild variant="ghost"><Link to="/connexion">Se connecter</Link></Button>
          <Button asChild><Link to="/inscription">Créer un compte</Link></Button>
        </div>
        <button className="rounded-full p-2 xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div className="border-t bg-background xl:hidden">
          <nav className="container-page flex flex-col gap-1 py-4">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: n.to === "/" }}
                className="rounded-xl px-3 py-2.5 font-medium" activeProps={{ className: "bg-secondary text-primary" }}>
                {n.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button asChild variant="outline"><Link to="/connexion" onClick={() => setOpen(false)}>Se connecter</Link></Button>
              <Button asChild><Link to="/inscription" onClick={() => setOpen(false)}>Créer un compte</Link></Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
