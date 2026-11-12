import { createFileRoute } from "@tanstack/react-router";
import { AcademyTenCourse } from "@/components/teranga/AcademyTenCourse";
import { courseTen } from "@/lib/academy-ten";

export const Route = createFileRoute(
  "/formations_/developper-entreprise-croissance-partenariats-marches",
)({
  head: () => ({
    meta: [
      { title: `${courseTen.title} — TERANGA ACADEMY` },
      { name: "description", content: courseTen.description },
      { property: "og:title", content: `${courseTen.title} — TERANGA ACADEMY` },
      { property: "og:description", content: courseTen.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademyTenCourse,
});
