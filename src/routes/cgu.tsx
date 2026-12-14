import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/teranga/LegalPage";
import { LEGAL_DOCS } from "@/lib/legal/config";

const TITLE = `${LEGAL_DOCS.cgu.title} — TERANGA STARTUP`;
const DESC =
  "Conditions d’accès et d’utilisation de la plateforme TERANGA STARTUP (version provisoire).";

export const Route = createFileRoute("/cgu")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "/cgu" },
    ],
    links: [{ rel: "canonical", href: "/cgu" }],
  }),
  component: () => <LegalPage doc="cgu" />,
});
