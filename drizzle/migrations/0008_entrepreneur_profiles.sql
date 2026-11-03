-- Profil entrepreneurial 1:1 (additif). Retour arrière : DROP TABLE public.entrepreneur_profiles; DROP FUNCTION public.entrepreneur_profiles_touch();
-- Lien 1:1 via public.profiles(id), lui-même en cascade depuis auth.users (convention du projet : seules profiles/user_roles référencent auth.users).
CREATE TABLE public.entrepreneur_profiles (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  sector text NOT NULL DEFAULT '' CHECK (char_length(sector) <= 80),
  stage text NOT NULL DEFAULT 'idee' CHECK (stage IN ('idee','prototype','lancement','croissance')),
  region text NOT NULL DEFAULT '' CHECK (char_length(region) <= 80),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  website text CHECK (website IS NULL OR (char_length(website) <= 255 AND website ~* '^https?://[^\s]+$')),
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.entrepreneur_profiles TO authenticated;
GRANT ALL ON public.entrepreneur_profiles TO service_role;
-- Visiteurs : uniquement les champs prévus pour l'annuaire, jamais user_id ni coordonnées.
GRANT SELECT (sector, stage, region, description, website) ON public.entrepreneur_profiles TO anon;

ALTER TABLE public.entrepreneur_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lire son profil entrepreneurial" ON public.entrepreneur_profiles
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Lire les profils entrepreneuriaux publics" ON public.entrepreneur_profiles
  FOR SELECT TO anon USING (is_public = true);
CREATE POLICY "Créer son profil entrepreneurial" ON public.entrepreneur_profiles
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Modifier son profil entrepreneurial" ON public.entrepreneur_profiles
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Supprimer son profil entrepreneurial" ON public.entrepreneur_profiles
  FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.entrepreneur_profiles_touch()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    NEW.user_id := OLD.user_id;
    NEW.created_at := OLD.created_at;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER entrepreneur_profiles_touch BEFORE INSERT OR UPDATE ON public.entrepreneur_profiles
  FOR EACH ROW EXECUTE FUNCTION public.entrepreneur_profiles_touch();