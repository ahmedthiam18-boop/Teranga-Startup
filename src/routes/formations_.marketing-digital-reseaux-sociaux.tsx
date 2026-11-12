import { createFileRoute } from "@tanstack/react-router";
import { AcademySixCourse } from "@/components/teranga/AcademySixCourse";
import { courseSix } from "@/lib/academy-six";

export const Route = createFileRoute("/formations_/marketing-digital-reseaux-sociaux")({
  head: () => ({
    meta: [
      { title: `${courseSix.title} — TERANGA ACADEMY` },
      { name: "description", content: courseSix.description },
      { property: "og:title", content: `${courseSix.title} — TERANGA ACADEMY` },
      { property: "og:description", content: courseSix.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademySixCourse,
});
