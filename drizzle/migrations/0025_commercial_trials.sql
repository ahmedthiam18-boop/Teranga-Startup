CREATE TABLE public.commercial_trials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  offer_key text NOT NULL CHECK (offer_key IN ('pro-essentiel','pro-business','pro-reseau','invest','invest-pro')),
  status text NOT NULL DEFAULT 'demande' CHECK (status IN ('demande','actif','expire','converti','annule')),
  requested_at timestamptz NOT NULL DEFAULT now(),
  started_at timestamptz,
  ends_at timestamptz,
  converted_at timestamptz,
  notes text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status = 'demande' OR status = 'annule' OR (started_at IS NOT NULL AND ends_at = started_at + interval '30 days'))
);
GRANT SELECT ON public.commercial_trials TO authenticated;
GRANT ALL ON public.commercial_trials TO service_role;
ALTER TABLE public.commercial_trials ENABLE ROW LEVEL SECURITY;
CREATE POLICY trials_admin_read ON public.commercial_trials FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER commercial_trial_audit AFTER INSERT OR UPDATE ON public.commercial_trials FOR EACH ROW EXECUTE FUNCTION public.commercial_audit_write();

CREATE FUNCTION public.expire_commercial_trials() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer; BEGIN
  UPDATE public.commercial_trials SET status='expire', updated_at=now() WHERE status='actif' AND ends_at <= now();
  GET DIAGNOSTICS n = ROW_COUNT;
  INSERT INTO public.notifications(user_id,category,title,message,link,dedupe_key)
  SELECT t.user_id,'commercial',
    'Votre essai se termine dans ' || d.days || CASE WHEN d.days=1 THEN ' jour' ELSE ' jours' END,
    'Aucun prélèvement automatique. Pour continuer l''offre, demandez une souscription explicite. Votre compte et vos données sont conservés.',
    '/nos-offres','trial-' || t.id || '-j' || d.days
  FROM public.commercial_trials t CROSS JOIN (VALUES (7),(3),(1)) d(days)
  JOIN public.profiles p ON p.id = t.user_id
  WHERE t.status='actif' AND t.ends_at > now() AND t.ends_at - now() <= make_interval(days => d.days)
  ON CONFLICT (user_id, dedupe_key) DO NOTHING;
  INSERT INTO public.notifications(user_id,category,title,message,link,dedupe_key)
  SELECT t.user_id,'commercial','Votre essai est terminé',
    'Les avantages payants sont suspendus ; votre compte et vos données sont conservés. Demandez une souscription pour continuer.',
    '/nos-offres','trial-' || t.id || '-expired'
  FROM public.commercial_trials t JOIN public.profiles p ON p.id = t.user_id WHERE t.status='expire'
  ON CONFLICT (user_id, dedupe_key) DO NOTHING;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.expire_commercial_trials() FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.request_commercial_trial(p_offer_key text, p_consent boolean) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid := auth.uid(); result uuid; BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
  IF p_consent IS NOT TRUE THEN RAISE EXCEPTION 'Consentement requis'; END IF;
  IF p_offer_key NOT IN ('pro-essentiel','pro-business','pro-reseau','invest','invest-pro') THEN RAISE EXCEPTION 'Offre non éligible'; END IF;
  IF EXISTS (SELECT 1 FROM public.commercial_offers WHERE key=p_offer_key AND active=false) THEN RAISE EXCEPTION 'Offre non éligible'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('commercial_trial:' || uid::text));
  IF EXISTS (SELECT 1 FROM public.commercial_trials WHERE user_id=uid) THEN RAISE EXCEPTION 'Essai déjà utilisé'; END IF;
  INSERT INTO public.commercial_trials(user_id,offer_key) VALUES(uid,p_offer_key) RETURNING id INTO result;
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.request_commercial_trial(text,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_commercial_trial(text,boolean) TO authenticated;

CREATE FUNCTION public.get_my_commercial_trial() RETURNS TABLE(offer_key text,status text,requested_at timestamptz,started_at timestamptz,ends_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT t.offer_key, CASE WHEN t.status='actif' AND t.ends_at<=now() THEN 'expire' ELSE t.status END, t.requested_at, t.started_at, t.ends_at
  FROM public.commercial_trials t WHERE t.user_id = auth.uid();
$$;
REVOKE ALL ON FUNCTION public.get_my_commercial_trial() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_commercial_trial() TO authenticated;

CREATE FUNCTION public.admin_commercial_trial(p_id uuid, p_action text, p_note text, p_confirm boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE cur public.commercial_trials; BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès réservé aux administrateurs'; END IF;
  IF p_confirm IS NOT TRUE OR length(trim(coalesce(p_note,''))) < 5 THEN RAISE EXCEPTION 'Confirmation et note requises'; END IF;
  SELECT * INTO cur FROM public.commercial_trials WHERE id=p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Essai introuvable'; END IF;
  IF p_action='activer' AND cur.status='demande' THEN
    UPDATE public.commercial_trials SET status='actif', started_at=now(), ends_at=now()+interval '30 days', notes=trim(p_note), updated_at=now() WHERE id=p_id;
  ELSIF p_action='convertir' AND cur.status IN ('actif','expire') THEN
    UPDATE public.commercial_trials SET status='converti', converted_at=now(), notes=trim(p_note), updated_at=now() WHERE id=p_id;
  ELSIF p_action='annuler' AND cur.status IN ('demande','actif') THEN
    UPDATE public.commercial_trials SET status='annule', notes=trim(p_note), updated_at=now() WHERE id=p_id;
  ELSE RAISE EXCEPTION 'Transition non autorisée'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.admin_commercial_trial(uuid,text,text,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_commercial_trial(uuid,text,text,boolean) TO authenticated;

SELECT cron.schedule('commercial-trials-daily', '0 7 * * *', 'SELECT public.expire_commercial_trials()');