import { createFileRoute } from "@tanstack/react-router";
import { AcademyCourse } from "@/components/teranga/AcademyCourse";
import { courseTwo } from "@/lib/academy";

export const Route = createFileRoute("/formations_/creer-formaliser-entreprise-senegal")({
  head: () => ({
    meta: [
      { title: `${courseTwo.title} — TERANGA ACADEMY` },
      { name: "description", content: courseTwo.description },
      { property: "og:title", content: `${courseTwo.title} — TERANGA ACADEMY` },
      { property: "og:description", content: courseTwo.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademyCourse,
});
