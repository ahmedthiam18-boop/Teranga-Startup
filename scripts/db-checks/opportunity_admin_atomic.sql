-- Run with psql -v ON_ERROR_STOP=1. All fixtures are rolled back, never published to the app.
BEGIN;
SELECT set_config('request.jwt.claim.sub', '2e2092be-cf2e-4c06-beaf-3c4b6c374f35', true);
SET LOCAL ROLE authenticated;
DO $$
DECLARE oid uuid; form jsonb; before_labels text[];
BEGIN
  form := jsonb_build_object('title','Transaction de contrôle', 'organization','Contrôle', 'type','Formation',
    'region','Sénégal','summary','Contrôle transactionnel sans conservation de données.',
    'source','Contrôle interne', 'criteria',jsonb_build_array('Critère initial'));
  oid := public.save_admin_opportunity(NULL,form);
  IF (SELECT status FROM public.opportunities WHERE id=oid) <> 'draft' THEN RAISE EXCEPTION 'Creation must be draft'; END IF;
  PERFORM public.save_admin_opportunity(oid, form || '{"criteria":["Premier critère","Second critère"]}');
  SELECT array_agg(label ORDER BY position) INTO before_labels FROM public.opportunity_criteria WHERE opportunity_id=oid;
  IF before_labels <> ARRAY['Premier critère','Second critère'] THEN RAISE EXCEPTION 'Order/replacement failed'; END IF;
  BEGIN
    PERFORM public.save_admin_opportunity(oid, form || '{"title":"Modification annulée","criteria":["Valide","x"]}');
    RAISE EXCEPTION 'Invalid criteria accepted';
  EXCEPTION WHEN check_violation THEN NULL; END;
  IF (SELECT title FROM public.opportunities WHERE id=oid) <> 'Transaction de contrôle' OR
     (SELECT array_agg(label ORDER BY position) FROM public.opportunity_criteria WHERE opportunity_id=oid) <> before_labels THEN
    RAISE EXCEPTION 'Atomic rollback failed';
  END IF;
  PERFORM set_config('teranga.test.opportunity_id',oid::text,true);
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
DO $$ BEGIN
  IF EXISTS(SELECT 1 FROM public.opportunities WHERE id=current_setting('teranga.test.opportunity_id')::uuid) OR
     EXISTS(SELECT 1 FROM public.opportunity_criteria WHERE opportunity_id=current_setting('teranga.test.opportunity_id')::uuid) THEN
    RAISE EXCEPTION 'Draft leaked to public';
  END IF;
  BEGIN
    PERFORM public.save_admin_opportunity(NULL,'{}');
    RAISE EXCEPTION 'Anonymous RPC allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
SET LOCAL ROLE authenticated;
DO $$ BEGIN
  BEGIN
    PERFORM public.save_admin_opportunity(NULL,'{}');
    RAISE EXCEPTION 'Non-admin RPC allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  IF EXISTS(SELECT 1 FROM public.opportunities WHERE id=current_setting('teranga.test.opportunity_id')::uuid) THEN
    RAISE EXCEPTION 'Draft leaked to non-admin'; END IF;
  UPDATE public.opportunities SET status='published' WHERE id=current_setting('teranga.test.opportunity_id')::uuid;
  IF FOUND THEN RAISE EXCEPTION 'Non-admin update allowed'; END IF;
END $$;
RESET ROLE;
SELECT set_config('request.jwt.claim.sub','2e2092be-cf2e-4c06-beaf-3c4b6c374f35',true);
SET LOCAL ROLE authenticated;
UPDATE public.opportunities SET status='published' WHERE id=current_setting('teranga.test.opportunity_id')::uuid;
RESET ROLE;
SET LOCAL ROLE anon;
DO $$ BEGIN
 IF (SELECT count(*) FROM public.opportunities WHERE id=current_setting('teranga.test.opportunity_id')::uuid) <> 1 OR
    (SELECT count(*) FROM public.opportunity_criteria WHERE opportunity_id=current_setting('teranga.test.opportunity_id')::uuid) <> 2 THEN
   RAISE EXCEPTION 'Published read failed'; END IF;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PASS: atomic save, ordered criteria, rollback, admin/non-admin, public visibility; no rows retained';