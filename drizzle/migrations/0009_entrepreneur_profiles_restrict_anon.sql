-- Les privilèges par défaut du schéma accordaient tout à anon : on ne garde que les colonnes publiques prévues.
REVOKE ALL ON public.entrepreneur_profiles FROM anon;
GRANT SELECT (sector, stage, region, description, website) ON public.entrepreneur_profiles TO anon;