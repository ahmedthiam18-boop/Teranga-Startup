import { createFileRoute } from "@tanstack/react-router";
import { AcademyNineCourse } from "@/components/teranga/AcademyNineCourse";
import { courseNine } from "@/lib/academy-nine";

export const Route = createFileRoute("/formations_/recruter-manager-developper-equipe")({
  head: () => ({
    meta: [
      { title: `${courseNine.title} — TERANGA ACADEMY` },
      { name: "description", content: courseNine.description },
      { property: "og:title", content: `${courseNine.title} — TERANGA ACADEMY` },
      { property: "og:description", content: courseNine.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademyNineCourse,
});
