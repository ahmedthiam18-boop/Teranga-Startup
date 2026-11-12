import { createFileRoute } from "@tanstack/react-router";
import { AcademySevenCourse } from "@/components/teranga/AcademySevenCourse";
import { courseSeven } from "@/lib/academy-seven";

export const Route = createFileRoute("/formations_/developper-ventes-negocier-fideliser-clients")({
  head: () => ({
    meta: [
      { title: `${courseSeven.title} — TERANGA ACADEMY` },
      { name: "description", content: courseSeven.description },
      { property: "og:title", content: `${courseSeven.title} — TERANGA ACADEMY` },
      { property: "og:description", content: courseSeven.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademySevenCourse,
});
