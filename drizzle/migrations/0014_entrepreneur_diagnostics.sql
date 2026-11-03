-- Diagnostic entrepreneurial privé (un par utilisateur, brouillon reprenable). Réversible : DROP TABLE public.entrepreneur_diagnostics; DROP FUNCTION public.entrepreneur_diagnostics_touch();
CREATE TABLE public.entrepreneur_diagnostics (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE DEFAULT auth.uid(),
  answers jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(answers) = 'object' AND pg_column_size(answers) < 20000),
  step integer NOT NULL DEFAULT 0 CHECK (step BETWEEN 0 AND 10),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','completed')),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.entrepreneur_diagnostics FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.entrepreneur_diagnostics TO authenticated;
GRANT ALL ON public.entrepreneur_diagnostics TO service_role;
ALTER TABLE public.entrepreneur_diagnostics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lire son diagnostic" ON public.entrepreneur_diagnostics FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Créer son diagnostic" ON public.entrepreneur_diagnostics FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Modifier son diagnostic" ON public.entrepreneur_diagnostics FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Supprimer son diagnostic" ON public.entrepreneur_diagnostics FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE FUNCTION public.entrepreneur_diagnostics_touch() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN NEW.user_id := OLD.user_id; NEW.created_at := OLD.created_at; END IF;
  NEW.completed_at := CASE WHEN NEW.status = 'completed' THEN now() ELSE NULL END;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER entrepreneur_diagnostics_touch BEFORE INSERT OR UPDATE ON public.entrepreneur_diagnostics
  FOR EACH ROW EXECUTE FUNCTION public.entrepreneur_diagnostics_touch();