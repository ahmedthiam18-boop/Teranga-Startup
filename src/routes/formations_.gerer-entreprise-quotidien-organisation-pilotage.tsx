import { createFileRoute } from "@tanstack/react-router";
import { AcademyEightCourse } from "@/components/teranga/AcademyEightCourse";
import { courseEight } from "@/lib/academy-eight";

export const Route = createFileRoute(
  "/formations_/gerer-entreprise-quotidien-organisation-pilotage",
)({
  head: () => ({
    meta: [
      { title: `${courseEight.title} — TERANGA ACADEMY` },
      { name: "description", content: courseEight.description },
      { property: "og:title", content: `${courseEight.title} — TERANGA ACADEMY` },
      { property: "og:description", content: courseEight.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademyEightCourse,
});
