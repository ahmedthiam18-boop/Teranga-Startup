-- Lot A security checks (non-admin + isolation between two users). Always rolls back.
-- Requires a connection allowed to SET ROLE authenticated/anon (e.g. the postgres role); the sandbox connection is not.
BEGIN;
CREATE TEMP TABLE results(name text, ok boolean);
GRANT ALL ON results TO authenticated, anon;
SELECT user_id AS admin_id FROM public.user_roles WHERE role='admin' LIMIT 1 \gset
\set user_a '''00000000-0000-4000-8000-0000000000aa'''
\set user_b '''00000000-0000-4000-8000-0000000000bb'''

-- Admin creates one published + one draft opportunity.
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', json_build_object('sub', :'admin_id', 'role','authenticated')::text, true);
INSERT INTO public.opportunities(id,title,organization,type,status,deadline) VALUES
 ('11111111-1111-4111-8111-111111111111','Test publié','Org test','Financement','published', current_date + 30),
 ('22222222-2222-4222-8222-222222222222','Test brouillon','Org test','Formation','draft', current_date + 30);

-- Visitors only see published.
SET LOCAL ROLE anon;
INSERT INTO results SELECT 'anon voit seulement publié', (SELECT count(*) FROM public.opportunities WHERE title LIKE 'Test %') = 1;

-- User A.
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', json_build_object('sub', :user_a, 'role','authenticated')::text, true);
DO $$ BEGIN INSERT INTO public.opportunities(title,organization,type) VALUES ('Pirate','X','Financement'); INSERT INTO results VALUES ('non-admin ne crée pas d''opportunité', false);
EXCEPTION WHEN insufficient_privilege THEN INSERT INTO results VALUES ('non-admin ne crée pas d''opportunité', true); END $$;
INSERT INTO public.favorites(opportunity_id) VALUES ('11111111-1111-4111-8111-111111111111');
DO $$ BEGIN INSERT INTO public.favorites(opportunity_id) VALUES ('22222222-2222-4222-8222-222222222222'); INSERT INTO results VALUES ('favori refusé sur brouillon', false);
EXCEPTION WHEN insufficient_privilege THEN INSERT INTO results VALUES ('favori refusé sur brouillon', true); END $$;
DO $$ BEGIN INSERT INTO public.favorites(opportunity_id) VALUES ('demo-fonds-agritech'); INSERT INTO results VALUES ('favori refusé sur fiche démo', false);
EXCEPTION WHEN invalid_text_representation THEN INSERT INTO results VALUES ('favori refusé sur fiche démo', true); END $$;
DO $$ BEGIN INSERT INTO public.applications(opportunity_id,status) VALUES ('11111111-1111-4111-8111-111111111111','accepted'); INSERT INTO results VALUES ('création directe acceptée refusée', false);
EXCEPTION WHEN insufficient_privilege OR raise_exception THEN INSERT INTO results VALUES ('création directe acceptée refusée', true); END $$;
INSERT INTO public.applications(id,opportunity_id,pitch) VALUES ('33333333-3333-4333-8333-333333333333','11111111-1111-4111-8111-111111111111','Mon projet');
DO $$ BEGIN UPDATE public.applications SET status='accepted' WHERE id='33333333-3333-4333-8333-333333333333'; INSERT INTO results VALUES ('candidat ne s''auto-approuve pas', false);
EXCEPTION WHEN raise_exception THEN INSERT INTO results VALUES ('candidat ne s''auto-approuve pas', true); END $$;
UPDATE public.applications SET status='submitted' WHERE id='33333333-3333-4333-8333-333333333333';
DO $$ BEGIN UPDATE public.applications SET pitch='modifié' WHERE id='33333333-3333-4333-8333-333333333333'; INSERT INTO results VALUES ('candidature soumise non modifiable', false);
EXCEPTION WHEN raise_exception THEN INSERT INTO results VALUES ('candidature soumise non modifiable', true); END $$;
DO $$ BEGIN PERFORM public.review_application('33333333-3333-4333-8333-333333333333','accepted',''); INSERT INTO results VALUES ('non-admin ne décide pas', false);
EXCEPTION WHEN raise_exception THEN INSERT INTO results VALUES ('non-admin ne décide pas', true); END $$;
DO $$ BEGIN INSERT INTO public.application_events(application_id,to_status) VALUES ('33333333-3333-4333-8333-333333333333','accepted'); INSERT INTO results VALUES ('historique sans écriture directe', false);
EXCEPTION WHEN insufficient_privilege THEN INSERT INTO results VALUES ('historique sans écriture directe', true); END $$;

-- User B sees nothing of A.
SELECT set_config('request.jwt.claims', json_build_object('sub', :user_b, 'role','authenticated')::text, true);
INSERT INTO results SELECT 'B ne voit pas les favoris de A', NOT EXISTS (SELECT 1 FROM public.favorites);
INSERT INTO results SELECT 'B ne voit pas les candidatures de A', NOT EXISTS (SELECT 1 FROM public.applications);
INSERT INTO results SELECT 'B ne voit pas l''historique de A', NOT EXISTS (SELECT 1 FROM public.application_events);
UPDATE public.applications SET status='withdrawn' WHERE id='33333333-3333-4333-8333-333333333333';

-- Admin decides.
SELECT set_config('request.jwt.claims', json_build_object('sub', :'admin_id', 'role','authenticated')::text, true);
DO $$ BEGIN PERFORM public.review_application('33333333-3333-4333-8333-333333333333','rejected',''); INSERT INTO results VALUES ('refus sans motif bloqué', false);
EXCEPTION WHEN raise_exception THEN INSERT INTO results VALUES ('refus sans motif bloqué', true); END $$;
SELECT public.review_application('33333333-3333-4333-8333-333333333333','accepted','Dossier complet');
INSERT INTO results SELECT 'admin accepte une candidature soumise', status='accepted' FROM public.applications WHERE id='33333333-3333-4333-8333-333333333333';
INSERT INTO results SELECT 'historique complet (3 étapes)', count(*)=3 FROM public.application_events WHERE application_id='33333333-3333-4333-8333-333333333333';

RESET ROLE;
SELECT name, CASE WHEN ok THEN 'OK' ELSE 'ÉCHEC' END AS resultat FROM results;
SELECT count(*) FILTER (WHERE NOT ok) AS echecs FROM results;
ROLLBACK;
