import { createFileRoute, redirect } from "@tanstack/react-router";

// Alias for the intuitive /admin/annuaire URL; the protected parent layout still applies.
export const Route = createFileRoute("/_authenticated/admin_/annuaire")({
  beforeLoad: () => {
    throw redirect({ to: "/admin-annuaire", replace: true });
  },
});
