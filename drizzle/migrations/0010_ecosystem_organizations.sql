-- Annuaire des structures de l'écosystème. Réversible : DROP TABLE public.ecosystem_organizations; DROP FUNCTION public.ecosystem_org_guard();
-- Aucune coordonnée privée n'est stockée ici ; aucune ligne n'est insérée.
CREATE TABLE public.ecosystem_organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) <= 80),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 120),
  category text NOT NULL CHECK (category IN ('incubateur','accelerateur','accompagnement','investisseur','financeur','partenaire','startup')),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 2000),
  region text NOT NULL DEFAULT '' CHECK (char_length(region) <= 80),
  city text NOT NULL DEFAULT '' CHECK (char_length(city) <= 80),
  website text CHECK (website IS NULL OR (website ~ '^https?://' AND char_length(website) <= 300)),
  logo_url text CHECK (logo_url IS NULL OR (logo_url ~ '^https://' AND char_length(logo_url) <= 300)),
  verification_source text NOT NULL DEFAULT '' CHECK (char_length(verification_source) <= 300),
  verified_at date,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ecosystem_organizations_public_idx ON public.ecosystem_organizations (status, category, region);

-- Les privilèges par défaut du schéma donnent tout à anon/authenticated : on repart de zéro.
REVOKE ALL ON public.ecosystem_organizations FROM anon, authenticated;
GRANT SELECT (id, slug, name, category, description, region, city, website, logo_url, verification_source, verified_at, status, created_at, updated_at)
  ON public.ecosystem_organizations TO anon, authenticated;
GRANT INSERT (slug, name, category, description, region, city, website, logo_url, verification_source, verified_at),
      UPDATE (slug, name, category, description, region, city, website, logo_url, verification_source, verified_at, status)
  ON public.ecosystem_organizations TO authenticated;
GRANT ALL ON public.ecosystem_organizations TO service_role;

ALTER TABLE public.ecosystem_organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture des fiches publiées et vérifiées" ON public.ecosystem_organizations
  FOR SELECT TO anon, authenticated
  USING (status = 'published' AND verified_at IS NOT NULL AND verification_source <> '');
CREATE POLICY "Admins lisent toutes les fiches" ON public.ecosystem_organizations
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins créent les fiches" ON public.ecosystem_organizations
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins modifient les fiches" ON public.ecosystem_organizations
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE FUNCTION public.ecosystem_org_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.status := 'draft';
    NEW.created_by := auth.uid();
    NEW.created_at := now();
  ELSE
    NEW.created_by := OLD.created_by;
    NEW.created_at := OLD.created_at;
    IF NEW.status <> OLD.status AND NOT (
      (OLD.status = 'draft' AND NEW.status IN ('published','archived')) OR
      (OLD.status = 'published' AND NEW.status IN ('draft','archived')) OR
      (OLD.status = 'archived' AND NEW.status = 'draft')) THEN
      RAISE EXCEPTION 'Changement de statut non autorisé' USING ERRCODE = '23514';
    END IF;
  END IF;
  IF NEW.status = 'published' AND (NEW.verified_at IS NULL OR btrim(NEW.verification_source) = '' OR btrim(NEW.description) = '') THEN
    RAISE EXCEPTION 'Publication impossible : description, source et date de vérification requises' USING ERRCODE = '23514';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER ecosystem_org_guard BEFORE INSERT OR UPDATE ON public.ecosystem_organizations
  FOR EACH ROW EXECUTE FUNCTION public.ecosystem_org_guard();