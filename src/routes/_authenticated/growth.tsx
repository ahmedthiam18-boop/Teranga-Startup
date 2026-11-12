import { createFileRoute } from "@tanstack/react-router";
import { GrowthWorkspace } from "@/components/growth/Workspace";
export const Route = createFileRoute("/_authenticated/growth")({
  validateSearch: (search: Record<string, unknown>) => ({
    view: typeof search["view"] === "string" ? search["view"] : "overview",
  }),
  head: () => ({
    meta: [
      { title: "TERANGA GROWTH AI — Direction marketing" },
      {
        name: "description",
        content:
          "Espace administrateur de stratégie et croissance organique avec validation humaine obligatoire.",
      },
      { property: "og:title", content: "TERANGA GROWTH AI — Direction marketing" },
      {
        property: "og:description",
        content: "Stratégie, contenus et validations de Teranga Startup.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GrowthWorkspace,
});
