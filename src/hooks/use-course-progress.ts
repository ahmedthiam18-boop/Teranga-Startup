import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/auth";
import { getMyCourseProgress, markMyLessonDone } from "@/lib/learning-progress.functions";
import { mergeProgress, type COURSE_SLUGS } from "@/lib/learning-progress";

/** Completed lessons: saved per account when signed in, page-only otherwise. */
export function useCourseProgress(
  courseSlug: (typeof COURSE_SLUGS)[number],
  order: readonly string[],
) {
  const { session, loading } = useAuth();
  const userId = session?.user.id;
  const identity = userId ?? null;
  const [local, setLocal] = useState<{ identity: string | null; items: string[] }>({
    identity,
    items: [],
  });
  // Reset synchronously on identity changes: no previous account's optimistic
  // completion may appear in the next account or anonymous session.
  if (local.identity !== identity) setLocal({ identity, items: [] });
  const qc = useQueryClient();
  const fetchFn = useServerFn(getMyCourseProgress);
  const markFn = useServerFn(markMyLessonDone);
  const key = ["course-progress", userId, courseSlug];
  const saved = useQuery({
    queryKey: key,
    enabled: !!userId,
    queryFn: () => fetchFn({ data: { courseSlug } }),
  });
  const mark = useMutation({
    mutationFn: (lessonId: string) => markFn({ data: { courseSlug, lessonId } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });
  const completed = mergeProgress(
    order,
    local.identity === identity ? local.items : [],
    userId ? (saved.data ?? []) : [],
  );
  return {
    completed,
    synced: !!userId,
    loading: loading || (!!userId && saved.isLoading),
    error: saved.isError || mark.isError,
    markDone(lessonId: string) {
      setLocal((state) => ({
        identity,
        items: [...(state.identity === identity ? state.items : []), lessonId],
      }));
      if (userId) mark.mutate(lessonId);
    },
  };
}
