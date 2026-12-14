import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/teranga/LegalPage";
import { LEGAL_DOCS } from "@/lib/legal/config";

const TITLE = `${LEGAL_DOCS.cgv.title} — TERANGA STARTUP`;
const DESC = "Conditions applicables aux services payants de TERANGA STARTUP (version provisoire).";

export const Route = createFileRoute("/cgv")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "/cgv" },
    ],
    links: [{ rel: "canonical", href: "/cgv" }],
  }),
  component: () => <LegalPage doc="cgv" />,
});
