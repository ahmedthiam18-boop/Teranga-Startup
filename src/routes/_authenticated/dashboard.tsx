import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Bell,
  Building2,
  ClipboardCheck,
  FileText,
  Heart,
  Loader2,
  Search,
  UserRound,
} from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { useAuth, useProfile } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/profiles";
import { APPLICATION_STATUS_LABEL } from "@/lib/opportunities";
import { useFavorites } from "@/lib/favorites";
import { getMyApplications } from "@/lib/applications.functions";
import { getDiagnosticOrganizations, getMyDiagnostic } from "@/lib/diagnostic.functions";
import { ORG_CATEGORY_LABEL, type OrgCategory } from "@/lib/ecosystem";
import {
  APPLICATION_STATUSES,
  countApplicationsByStatus,
  diagnosticSummary,
  greetingName,
  profileCompletion,
} from "@/lib/dashboard";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Tableau de bord — TERANGA STARTUP" },
      {
        name: "description",
        content: "Votre profil, diagnostic, favoris, candidatures et structures suggérées.",
      },
      { property: "og:title", content: "Tableau de bord — TERANGA STARTUP" },
      { property: "og:description", content: "Votre espace entrepreneur TERANGA STARTUP." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { session } = useAuth();
  const uid = session?.user.id;
  const profile = useProfile();
  const loadDiag = useServerFn(getMyDiagnostic);
  const loadApps = useServerFn(getMyApplications);
  const diag = useQuery({
    queryKey: ["my-diagnostic", uid],
    queryFn: () => loadDiag(),
    enabled: !!uid,
  });
  const favs = useFavorites();
  const apps = useQuery({
    queryKey: ["applications", uid],
    queryFn: () => loadApps(),
    enabled: !!uid,
  });
  const first = greetingName(profile.data?.full_name);
  const completion = profileCompletion(profile.data, diag.data?.profile);
  const summary = diagnosticSummary(diag.data?.diagnostic);
  const counts = countApplicationsByStatus(apps.data ?? []);

  return (
    <>
      <PageHeader
        eyebrow="Tableau de bord"
        title={first ? `Bonjour ${first}` : "Votre tableau de bord"}
        description="Votre projet mérite les bonnes connexions."
      />
      <section className="container-page space-y-6 py-10">
        <nav aria-label="Raccourcis" className="flex flex-wrap gap-2">
          <Shortcut to="/opportunites" icon={<Search />}>
            Opportunités
          </Shortcut>
          <Shortcut to="/mes-candidatures" icon={<FileText />}>
            Mes candidatures
          </Shortcut>
          <Shortcut to="/notifications" icon={<Bell />}>
            Mes alertes
          </Shortcut>
          <Shortcut to="/favoris" icon={<Heart />}>
            Favoris
          </Shortcut>
          <Shortcut to="/profil" icon={<UserRound />}>
            Profil
          </Shortcut>
          <Shortcut to="/diagnostic" icon={<ClipboardCheck />}>
            Diagnostic
          </Shortcut>
          <Shortcut to="/ecosysteme" icon={<Building2 />}>
            Annuaire
          </Shortcut>
        </nav>

        <div className="grid gap-4 md:grid-cols-2">
          <Card
            title="Profil"
            state={
              profile.isPending || diag.isPending
                ? "loading"
                : profile.error || diag.error
                  ? "error"
                  : "ok"
            }
            onRetry={() => {
              void profile.refetch();
              void diag.refetch();
            }}
          >
            {profile.data && (
              <p className="text-sm text-muted-foreground">{ROLE_LABEL[profile.data.role]}</p>
            )}
            <p className="mt-2 font-display text-2xl text-primary-deep">
              {completion.done}/{completion.total} éléments complétés
            </p>
            {completion.complete ? (
              <p className="mt-1 text-sm">Votre profil est complet.</p>
            ) : (
              <p className="mt-1 text-sm">À compléter : {completion.missing.join(", ")}.</p>
            )}
            <Button asChild size="sm" className="mt-4">
              <Link to="/profil">
                {completion.complete ? "Voir mon profil" : "Compléter mon profil"}
              </Link>
            </Button>
          </Card>

          <Card
            title="Diagnostic"
            state={diag.isPending ? "loading" : diag.error ? "error" : "ok"}
            onRetry={() => void diag.refetch()}
          >
            {summary.state === "none" ? (
              <>
                <p className="text-sm">Vous n'avez pas encore commencé votre diagnostic.</p>
                <Button asChild size="sm" className="mt-4">
                  <Link to="/diagnostic">Commencer le diagnostic</Link>
                </Button>
              </>
            ) : summary.state === "draft" ? (
              <>
                <p className="text-sm">Diagnostic en brouillon.</p>
                <Button asChild size="sm" className="mt-4">
                  <Link to="/diagnostic">Reprendre</Link>
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm">Diagnostic terminé — niveau d'orientation :</p>
                <p className="font-display text-2xl text-primary-deep">{summary.level}</p>
                <Button asChild size="sm" variant="outline" className="mt-4">
                  <Link to="/diagnostic">Consulter ou mettre à jour</Link>
                </Button>
                <Button asChild size="sm" variant="ghost" className="mt-4 ml-2">
                  <Link to="/diagnostic-rapport">Mon rapport</Link>
                </Button>
              </>
            )}
          </Card>

          <Card
            title="Opportunités sauvegardées"
            state={favs.isPending ? "loading" : favs.error ? "error" : "ok"}
            onRetry={() => void favs.refetch()}
          >
            <p className="font-display text-3xl text-primary-deep">
              {favs.data?.items.length ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              {favs.data?.items.length
                ? "opportunité(s) publiée(s) en favori"
                : "Aucun favori pour l'instant."}
            </p>
            <Button asChild size="sm" variant="outline" className="mt-4">
              <Link to={favs.data?.items.length ? "/favoris" : "/opportunites"}>
                {favs.data?.items.length ? "Voir mes favoris" : "Parcourir les opportunités"}
              </Link>
            </Button>
          </Card>

          <Card
            title="Mes candidatures"
            state={apps.isPending ? "loading" : apps.error ? "error" : "ok"}
            onRetry={() => void apps.refetch()}
          >
            {apps.data?.length ? (
              <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
                {APPLICATION_STATUSES.map((s) => (
                  <li
                    key={s}
                    className={`rounded-lg border p-2 ${counts[s] ? "" : "text-muted-foreground"}`}
                  >
                    <span className="block font-display text-xl text-primary-deep">
                      {counts[s]}
                    </span>
                    {APPLICATION_STATUS_LABEL[s]}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm">
                Aucune candidature pour l'instant. Candidatez depuis la fiche d'une opportunité
                publiée.
              </p>
            )}
            <Button asChild size="sm" variant="outline" className="mt-4">
              <Link to="/mes-candidatures">Voir mes candidatures</Link>
            </Button>
          </Card>
        </div>

        {summary.state === "completed" ? (
          <SuggestedOrgs uid={uid} />
        ) : (
          <Card title="Structures suggérées" state="ok">
            <p className="text-sm">
              Terminez votre diagnostic pour recevoir des suggestions de structures vérifiées de
              l'annuaire.
            </p>
            <Button asChild size="sm" variant="outline" className="mt-4">
              <Link to="/ecosysteme">Consulter l'annuaire</Link>
            </Button>
          </Card>
        )}

        {profile.data?.role === "investor" && (
          <div className="rounded-3xl border bg-gold-soft p-5 text-sm">
            <Link to="/investisseur" className="font-semibold text-gold-foreground underline">
              Accéder à l'espace investisseur
            </Link>
          </div>
        )}
      </section>
    </>
  );
}

function SuggestedOrgs({ uid }: { uid: string | undefined }) {
  const loadOrgs = useServerFn(getDiagnosticOrganizations);
  const orgs = useQuery({
    queryKey: ["diagnostic-organizations", uid],
    queryFn: () => loadOrgs(),
    enabled: !!uid,
  });
  return (
    <Card
      title="Structures suggérées"
      state={orgs.isPending ? "loading" : orgs.error ? "error" : "ok"}
      onRetry={() => void orgs.refetch()}
    >
      <p className="text-xs text-muted-foreground">
        Fiches publiées et vérifiées de l'annuaire, selon vos besoins. Ni appel ouvert ni
        financement garanti.
      </p>
      {orgs.data?.length ? (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {orgs.data.slice(0, 4).map((o) => (
            <li key={o.id} className="min-w-0 rounded-lg border p-3 text-sm">
              <Link
                to="/ecosysteme/$slug"
                params={{ slug: o.slug }}
                className="break-words font-medium text-primary hover:underline"
              >
                {o.name}
              </Link>
              <p className="text-xs text-muted-foreground">
                {ORG_CATEGORY_LABEL[o.category as OrgCategory] ?? o.category} · {o.reasons[0]}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm">
          Aucune structure publiée ne correspond pour l'instant à vos besoins.
        </p>
      )}
      <Button asChild size="sm" variant="outline" className="mt-4">
        <Link to="/ecosysteme">Consulter l'annuaire</Link>
      </Button>
    </Card>
  );
}

function Shortcut({
  to,
  icon,
  children,
}: {
  to:
    | "/opportunites"
    | "/mes-candidatures"
    | "/notifications"
    | "/favoris"
    | "/profil"
    | "/diagnostic"
    | "/ecosysteme";
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <Button asChild variant="outline" size="sm" className="[&_svg]:size-4">
      <Link to={to}>
        {icon}
        {children}
      </Link>
    </Button>
  );
}

function Card({
  title,
  state,
  onRetry,
  children,
}: {
  title: string;
  state: "loading" | "error" | "ok";
  onRetry?: () => void;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-3xl border bg-card p-6 shadow-soft" aria-label={title}>
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h2>
      {state === "loading" ? (
        <p className="flex items-center gap-2 text-sm">
          <Loader2 className="size-4 animate-spin" />
          Chargement…
        </p>
      ) : state === "error" ? (
        <div className="space-y-2">
          <p role="alert" className="text-sm text-destructive">
            Impossible de charger cette section.
          </p>
          {onRetry && (
            <Button size="sm" variant="outline" onClick={onRetry}>
              Réessayer
            </Button>
          )}
        </div>
      ) : (
        children
      )}
    </section>
  );
}
