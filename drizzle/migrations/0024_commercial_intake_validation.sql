CREATE OR REPLACE FUNCTION public.submit_commercial_request(p_form jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE email_value text:=lower(trim(p_form->>'email')); offer_value text:=p_form->>'offer_key';
BEGIN
IF jsonb_typeof(p_form) IS DISTINCT FROM 'object'
 OR COALESCE(p_form->>'website','') <> ''
 OR p_form->'consent' IS DISTINCT FROM 'true'::jsonb
 OR COALESCE(p_form->>'kind','') NOT IN ('devis','demonstration')
 OR jsonb_typeof(p_form->'organization') IS DISTINCT FROM 'string'
 OR jsonb_typeof(p_form->'contact_name') IS DISTINCT FROM 'string'
 OR jsonb_typeof(p_form->'email') IS DISTINCT FROM 'string'
 OR (p_form ? 'message' AND jsonb_typeof(p_form->'message') IS DISTINCT FROM 'string')
 OR email_value IS NULL OR email_value !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR length(email_value)>254
 OR length(trim(p_form->>'organization')) NOT BETWEEN 2 AND 200
 OR length(trim(p_form->>'contact_name')) NOT BETWEEN 2 AND 120
 OR length(COALESCE(p_form->>'message',''))>2000
 OR COALESCE(offer_value,'') !~ '^[a-z0-9-]{3,80}$'
THEN RAISE EXCEPTION 'Champs invalides'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.commercial_offers WHERE key=offer_value AND active) AND (offer_value NOT IN ('pro-essentiel','pro-business','pro-reseau','invest','invest-pro','institution','visibilite-evenement','visibilite-programme','visibilite-complete','partenariat-annuel') OR EXISTS(SELECT 1 FROM public.commercial_offers WHERE key=offer_value AND NOT active)) THEN RAISE EXCEPTION 'Offre indisponible'; END IF;
PERFORM pg_advisory_xact_lock(hashtext('commercial-intake'));
IF EXISTS(SELECT 1 FROM public.commercial_requests WHERE lower(email)=email_value AND created_at>now()-interval '1 hour') OR (SELECT count(*) FROM public.commercial_requests WHERE created_at>now()-interval '1 hour')>=50 THEN RAISE EXCEPTION 'Veuillez patienter avant une nouvelle demande'; END IF;
INSERT INTO public.commercial_requests(offer_key,kind,organization,contact_name,email,message) VALUES(offer_value,p_form->>'kind',trim(p_form->>'organization'),trim(p_form->>'contact_name'),email_value,COALESCE(p_form->>'message',''));
END $$;
REVOKE ALL ON FUNCTION public.submit_commercial_request(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_commercial_request(jsonb) TO anon,authenticated;