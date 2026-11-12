import { createFileRoute } from "@tanstack/react-router";
import { AcademyThreeCourse } from "@/components/teranga/AcademyThreeCourse";
import { courseThree } from "@/lib/academy-three";

export const Route = createFileRoute("/formations_/etude-de-marche-strategie-commerciale")({
  head: () => ({
    meta: [
      { title: `${courseThree.title} — TERANGA ACADEMY` },
      { name: "description", content: courseThree.description },
      { property: "og:title", content: `${courseThree.title} — TERANGA ACADEMY` },
      { property: "og:description", content: courseThree.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademyThreeCourse,
});
