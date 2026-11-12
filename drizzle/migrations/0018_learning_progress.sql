CREATE TABLE public.learning_progress (
  user_id uuid NOT NULL,
  course_slug text NOT NULL CHECK (course_slug ~ '^[a-z0-9-]{3,80}$'),
  lesson_id text NOT NULL CHECK (lesson_id ~ '^[A-Za-z0-9_.-]{1,80}$'),
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_slug, lesson_id)
);
GRANT SELECT, INSERT ON public.learning_progress TO authenticated;
GRANT ALL ON public.learning_progress TO service_role;
ALTER TABLE public.learning_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own progress read" ON public.learning_progress FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own progress insert" ON public.learning_progress FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);