import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/teranga/LegalPage";
import { LEGAL_DOCS } from "@/lib/legal/config";

const TITLE = `${LEGAL_DOCS.privacy.title} — TERANGA STARTUP`;
const DESC =
  "Données personnelles traitées par TERANGA STARTUP, finalités et choix des utilisateurs (version provisoire).";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "/confidentialite" },
    ],
    links: [{ rel: "canonical", href: "/confidentialite" }],
  }),
  component: () => <LegalPage doc="privacy" />,
});
