import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — TERANGA STARTUP" },
      { name: "description", content: "Nouvelles opportunités, rappels d'échéances et messages." },
      { property: "og:title", content: "Notifications — TERANGA STARTUP" },
      { property: "og:description", content: "Nouvelles opportunités, rappels d'échéances et messages." },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  return (
    <>
      <PageHeader eyebrow="Notifications" title="Mes notifications" description="Nouvelles opportunités, rappels d'échéances et messages." />
      <section className="container-page py-12">
        <ComingSoon features={["Alertes nouvelles opportunités", "Rappels d'échéance", "Préférences de notification"]} />
      </section>
    </>
  );
}
