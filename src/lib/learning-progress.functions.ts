import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { COURSE_SLUGS, progressInput } from "./learning-progress";

export const getMyCourseProgress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({ courseSlug: z.enum(COURSE_SLUGS) })
      .strict()
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const r = await context.supabase
      .from("learning_progress")
      .select("lesson_id")
      .eq("user_id", context.userId)
      .eq("course_slug", data.courseSlug);
    if (r.error) throw new Error("Impossible de charger votre progression.");
    return r.data.map((row) => row.lesson_id);
  });

export const markMyLessonDone = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => progressInput.parse(input))
  .handler(async ({ context, data }) => {
    const r = await context.supabase
      .from("learning_progress")
      .upsert(
        { user_id: context.userId, course_slug: data.courseSlug, lesson_id: data.lessonId },
        { onConflict: "user_id,course_slug,lesson_id", ignoreDuplicates: true },
      );
    if (r.error) throw new Error("Progression non enregistrée.");
    return { ok: true };
  });
