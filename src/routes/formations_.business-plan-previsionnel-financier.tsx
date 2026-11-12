import { createFileRoute } from "@tanstack/react-router";
import { AcademyFourCourse } from "@/components/teranga/AcademyFourCourse";
import { courseFour } from "@/lib/academy-four";

export const Route = createFileRoute("/formations_/business-plan-previsionnel-financier")({
  head: () => ({
    meta: [
      { title: `${courseFour.title} — TERANGA ACADEMY` },
      { name: "description", content: courseFour.description },
      { property: "og:title", content: `${courseFour.title} — TERANGA ACADEMY` },
      { property: "og:description", content: courseFour.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademyFourCourse,
});
