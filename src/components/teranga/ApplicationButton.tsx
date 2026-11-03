import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { createMyApplication, getMyApplications } from "@/lib/applications.functions";
import { APPLICATION_STATUS_LABEL } from "@/lib/applications";

export function ApplicationButton({ opportunityId }: { opportunityId: string }) {
  const { session, loading } = useAuth();
  const read = useServerFn(getMyApplications);
  const create = useServerFn(createMyApplication);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const applications = useQuery({
    queryKey: ["applications", session?.user.id],
    queryFn: () => read(),
    enabled: !loading && !!session,
  });
  const mutation = useMutation({
    mutationFn: () => create({ data: { opportunityId } }),
    onSuccess: async (id) => {
      await qc.invalidateQueries({ queryKey: ["applications"] });
      await navigate({ to: "/mes-candidatures/$id", params: { id } });
    },
  });
  if (loading) return null;
  if (!session)
    return (
      <Button asChild>
        <Link to="/connexion" search={{ redirect: `/opportunites/${opportunityId}` }}>
          Se connecter pour candidater
        </Link>
      </Button>
    );
  const existing = applications.data?.find((a) => a.opportunity_id === opportunityId);
  if (existing)
    return (
      <div className="space-y-2">
        <p className="text-sm">Candidature : {APPLICATION_STATUS_LABEL[existing.status]}</p>
        <Button asChild variant="outline">
          <Link to="/mes-candidatures/$id" params={{ id: existing.id }}>
            Suivre ma candidature
          </Link>
        </Button>
      </div>
    );
  return (
    <div className="space-y-2">
      <Button
        disabled={applications.isPending || mutation.isPending}
        onClick={() => (applications.isError ? void applications.refetch() : mutation.mutate())}
      >
        {applications.isError ? "Réessayer" : mutation.isPending ? "Création…" : "Candidater"}
      </Button>
      {mutation.error && (
        <p role="alert" className="text-sm text-destructive">
          {mutation.error.message}
        </p>
      )}
    </div>
  );
}
