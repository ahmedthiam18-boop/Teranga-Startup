import { createFileRoute } from "@tanstack/react-router";
import { AcademyFiveCourse } from "@/components/teranga/AcademyFiveCourse";
import { courseFive } from "@/lib/academy-five";

export const Route = createFileRoute("/formations_/rechercher-financement-preparer-dossier")({
  head: () => ({
    meta: [
      { title: `${courseFive.title} — TERANGA ACADEMY` },
      { name: "description", content: courseFive.description },
      { property: "og:title", content: `${courseFive.title} — TERANGA ACADEMY` },
      { property: "og:description", content: courseFive.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademyFiveCourse,
});
