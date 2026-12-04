CREATE OR REPLACE FUNCTION public.commercial_offer_audience(p_key text)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(
    (SELECT audience FROM public.commercial_offers WHERE key = p_key),
    CASE
      WHEN p_key IN ('pro-essentiel','pro-business','pro-reseau') THEN 'Structures'
      WHEN p_key IN ('invest','invest-pro') THEN 'Investisseurs'
      WHEN p_key = 'institution' THEN 'Institutions'
      WHEN p_key IN ('visibilite-evenement','visibilite-programme','visibilite-complete','partenariat-annuel') THEN 'Visibilité'
    END)
$$;

CREATE OR REPLACE FUNCTION public.commercial_allowed_audiences(p_uid uuid)
RETURNS text[] LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE r text;
BEGIN
  IF p_uid IS NULL THEN RETURN ARRAY['Visibilité']; END IF;
  IF public.has_role(p_uid, 'admin') THEN
    RETURN ARRAY['Structures','Investisseurs','Institutions','Visibilité'];
  END IF;
  SELECT role::text INTO r FROM public.profiles WHERE id = p_uid;
  RETURN CASE r
    WHEN 'partner' THEN ARRAY['Structures','Visibilité']
    WHEN 'investor' THEN ARRAY['Investisseurs','Visibilité']
    WHEN 'institution' THEN ARRAY['Institutions','Visibilité']
    ELSE ARRAY['Visibilité']
  END;
END $$;

CREATE OR REPLACE FUNCTION public.my_commercial_audiences()
RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.commercial_allowed_audiences(auth.uid())
$$;

REVOKE EXECUTE ON FUNCTION public.commercial_allowed_audiences(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.commercial_allowed_audiences(uuid) TO service_role;
REVOKE EXECUTE ON FUNCTION public.commercial_offer_audience(text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.commercial_offer_audience(text) TO service_role;
REVOKE EXECUTE ON FUNCTION public.my_commercial_audiences() FROM public;
GRANT EXECUTE ON FUNCTION public.my_commercial_audiences() TO anon, authenticated, service_role;

DROP POLICY IF EXISTS offers_read ON public.commercial_offers;
CREATE POLICY offers_read_by_audience ON public.commercial_offers
  FOR SELECT TO anon, authenticated
  USING (audience IN (SELECT unnest(public.my_commercial_audiences())));

CREATE OR REPLACE FUNCTION public.submit_commercial_request(p_form jsonb)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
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
IF (public.commercial_offer_audience(offer_value) = ANY (public.commercial_allowed_audiences(auth.uid()))) IS NOT TRUE THEN RAISE EXCEPTION 'Offre non autorisée pour votre profil'; END IF;
PERFORM pg_advisory_xact_lock(hashtext('commercial-intake'));
IF EXISTS(SELECT 1 FROM public.commercial_requests WHERE lower(email)=email_value AND created_at>now()-interval '1 hour') OR (SELECT count(*) FROM public.commercial_requests WHERE created_at>now()-interval '1 hour')>=50 THEN RAISE EXCEPTION 'Veuillez patienter avant une nouvelle demande'; END IF;
INSERT INTO public.commercial_requests(offer_key,kind,organization,contact_name,email,message) VALUES(offer_value,p_form->>'kind',trim(p_form->>'organization'),trim(p_form->>'contact_name'),email_value,COALESCE(p_form->>'message',''));
END $function$;

CREATE OR REPLACE FUNCTION public.request_commercial_trial(p_offer_key text, p_consent boolean)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); result uuid; BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
  IF p_consent IS NOT TRUE THEN RAISE EXCEPTION 'Consentement requis'; END IF;
  IF p_offer_key NOT IN ('pro-essentiel','pro-business','pro-reseau','invest','invest-pro') THEN RAISE EXCEPTION 'Offre non éligible'; END IF;
  IF EXISTS (SELECT 1 FROM public.commercial_offers WHERE key=p_offer_key AND active=false) THEN RAISE EXCEPTION 'Offre non éligible'; END IF;
  IF (public.commercial_offer_audience(p_offer_key) = ANY (public.commercial_allowed_audiences(uid))) IS NOT TRUE THEN RAISE EXCEPTION 'Offre non autorisée pour votre profil'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('commercial_trial:' || uid::text));
  IF EXISTS (SELECT 1 FROM public.commercial_trials WHERE user_id=uid) THEN RAISE EXCEPTION 'Essai déjà utilisé'; END IF;
  INSERT INTO public.commercial_trials(user_id,offer_key) VALUES(uid,p_offer_key) RETURNING id INTO result;
  RETURN result;
END $function$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  r text := NEW.raw_user_meta_data->>'role';
BEGIN
  IF r IS NULL OR r NOT IN ('entrepreneur','startup','investor','partner','institution') THEN
    r := 'entrepreneur';
  END IF;
  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (
    NEW.id,
    left(coalesce(NEW.raw_user_meta_data->>'full_name', ''), 100),
    coalesce(NEW.email, ''),
    nullif(left(coalesce(NEW.raw_user_meta_data->>'phone', ''), 20), ''),
    r::public.product_role
  );
  RETURN NEW;
END $function$;