import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

const cols = [
  {
    title: "Plateforme",
    links: [
      ["/opportunites", "Opportunités"],
      ["/startups", "Startups"],
      ["/formations", "Formations"],
      ["/ressources", "Ressources"],
    ],
  },
  {
    title: "Écosystème",
    links: [
      ["/ecosysteme", "Acteurs"],
      ["/investisseur", "Espace investisseur"],
      ["/actualites", "Actualités"],
    ],
  },
  {
    title: "Mon espace",
    links: [
      ["/dashboard", "Tableau de bord"],
      ["/diagnostic", "Diagnostic"],
      ["/favoris", "Favoris"],
      ["/a-propos", "À propos"],
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="mt-24 bg-primary-deep text-primary-foreground">
      <div className="container-page grid gap-10 py-16 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 font-display text-xl text-gold">
            Informer. Former. Orienter. Connecter.
          </p>
          <p className="mt-3 max-w-sm text-sm text-primary-foreground/70">
            La plateforme de l'écosystème entrepreneurial sénégalais. Votre projet mérite les bonnes
            connexions.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gold">{c.title}</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-primary-foreground/75">
              {c.links.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="hover:text-primary-foreground">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-primary-foreground/10">
        <div className="container-page flex flex-col justify-between gap-2 py-6 text-xs text-primary-foreground/60 md:flex-row">
          <span>© {new Date().getFullYear()} TERANGA STARTUP — Fait avec teranga au Sénégal.</span>
          <span>Les contenus marqués « Donnée de démonstration » sont fictifs.</span>
        </div>
      </div>
    </footer>
  );
}
