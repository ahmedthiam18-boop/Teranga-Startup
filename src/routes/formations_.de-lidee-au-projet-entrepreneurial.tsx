import { createFileRoute } from "@tanstack/react-router";
import { AcademyOneCourse } from "@/components/teranga/AcademyOneCourse";
import { courseOne } from "@/lib/academy-one";

export const Route = createFileRoute("/formations_/de-lidee-au-projet-entrepreneurial")({
  head: () => ({
    meta: [
      { title: `${courseOne.title} — TERANGA ACADEMY` },
      { name: "description", content: courseOne.description },
      { property: "og:title", content: `${courseOne.title} — TERANGA ACADEMY` },
      { property: "og:description", content: courseOne.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademyOneCourse,
});
