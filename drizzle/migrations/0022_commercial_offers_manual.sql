CREATE TABLE public.commercial_offers (key text PRIMARY KEY CHECK (key ~ '^[a-z0-9-]{3,80}$'), name text NOT NULL, audience text NOT NULL CHECK (audience IN ('Structures','Investisseurs','Institutions','Visibilité')), price integer CHECK (price >= 0), period text NOT NULL DEFAULT 'mois', quote_only boolean NOT NULL DEFAULT false, description text NOT NULL DEFAULT '', features jsonb NOT NULL DEFAULT '[]', cta text NOT NULL DEFAULT 'devis' CHECK (cta IN ('devis','demonstration')), active boolean NOT NULL DEFAULT true, position integer NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.commercial_offers TO anon, authenticated;
GRANT ALL ON public.commercial_offers TO service_role;
ALTER TABLE public.commercial_offers ENABLE ROW LEVEL SECURITY;
CREATE POLICY offers_read ON public.commercial_offers FOR SELECT USING (active OR public.has_role(auth.uid(),'admin'));
CREATE TABLE public.commercial_requests (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), offer_key text NOT NULL, kind text NOT NULL CHECK (kind IN ('devis','demonstration')), organization text NOT NULL, contact_name text NOT NULL, email text NOT NULL, message text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'nouvelle' CHECK (status IN ('nouvelle','contactee','en_cours','cloturee')), notes text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.commercial_requests TO authenticated;
GRANT ALL ON public.commercial_requests TO service_role;
ALTER TABLE public.commercial_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY requests_admin ON public.commercial_requests FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE INDEX commercial_requests_email_date ON public.commercial_requests(lower(email),created_at);
CREATE TABLE public.commercial_subscriptions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization text NOT NULL, offer_key text NOT NULL REFERENCES public.commercial_offers(key), status text NOT NULL DEFAULT 'en_attente' CHECK (status IN ('essai','actif','en_attente','suspendu','expire')), start_date date, end_date date, notes text NOT NULL DEFAULT '', updated_at timestamptz NOT NULL DEFAULT now(), CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date));
GRANT SELECT ON public.commercial_subscriptions TO authenticated;
GRANT ALL ON public.commercial_subscriptions TO service_role;
ALTER TABLE public.commercial_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY subscriptions_admin ON public.commercial_subscriptions FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TABLE public.commercial_audit (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), entity text NOT NULL, entity_id text NOT NULL, actor_id uuid, before_data jsonb, after_data jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.commercial_audit TO authenticated;
GRANT ALL ON public.commercial_audit TO service_role;
ALTER TABLE public.commercial_audit ENABLE ROW LEVEL SECURITY;
CREATE POLICY audit_admin ON public.commercial_audit FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE FUNCTION public.commercial_audit_write() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN INSERT INTO public.commercial_audit(entity,entity_id,actor_id,before_data,after_data) VALUES(TG_TABLE_NAME,COALESCE(to_jsonb(NEW)->>'id',to_jsonb(NEW)->>'key'),auth.uid(),CASE WHEN TG_OP='UPDATE' THEN to_jsonb(OLD) ELSE NULL END,to_jsonb(NEW)); RETURN NEW; END $$;
CREATE TRIGGER commercial_offer_audit AFTER INSERT OR UPDATE ON public.commercial_offers FOR EACH ROW EXECUTE FUNCTION public.commercial_audit_write();
CREATE TRIGGER commercial_request_audit AFTER INSERT OR UPDATE ON public.commercial_requests FOR EACH ROW EXECUTE FUNCTION public.commercial_audit_write();
CREATE TRIGGER commercial_subscription_audit AFTER INSERT OR UPDATE ON public.commercial_subscriptions FOR EACH ROW EXECUTE FUNCTION public.commercial_audit_write();
CREATE FUNCTION public.save_commercial(p_entity text,p_id text,p_form jsonb) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE result text; BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès réservé aux administrateurs'; END IF;
IF p_entity='offer' THEN
IF length(trim(p_form->>'name')) NOT BETWEEN 2 AND 160 OR length(p_form->>'description')>2000 OR jsonb_typeof(p_form->'features')<>'array' OR jsonb_array_length(p_form->'features')>30 OR length(p_form->>'period') NOT BETWEEN 1 AND 80 THEN RAISE EXCEPTION 'Champs invalides'; END IF;
INSERT INTO public.commercial_offers(key,name,audience,price,period,quote_only,description,features,cta,active,position) VALUES(p_id,p_form->>'name',p_form->>'audience',(p_form->>'price')::integer,p_form->>'period',(p_form->>'quote_only')::boolean,p_form->>'description',p_form->'features',p_form->>'cta',(p_form->>'active')::boolean,(p_form->>'position')::integer) ON CONFLICT(key) DO UPDATE SET name=EXCLUDED.name,audience=EXCLUDED.audience,price=EXCLUDED.price,period=EXCLUDED.period,quote_only=EXCLUDED.quote_only,description=EXCLUDED.description,features=EXCLUDED.features,cta=EXCLUDED.cta,active=EXCLUDED.active,position=EXCLUDED.position,updated_at=now(); result:=p_id;
ELSIF p_entity='request' THEN
UPDATE public.commercial_requests SET status=p_form->>'status',notes=p_form->>'notes',updated_at=now() WHERE id=p_id::uuid RETURNING id::text INTO result;
IF result IS NULL THEN RAISE EXCEPTION 'Demande introuvable'; END IF;
ELSIF p_entity='subscription' THEN
IF length(trim(p_form->>'organization')) NOT BETWEEN 2 AND 200 THEN RAISE EXCEPTION 'Client requis'; END IF;
IF p_form->>'status'='actif' AND (NOT COALESCE((p_form->>'confirm_activation')::boolean,false) OR NULLIF(p_form->>'start_date','') IS NULL OR length(trim(p_form->>'notes'))<5) THEN RAISE EXCEPTION 'Activation explicite, date et note requises'; END IF;
INSERT INTO public.commercial_subscriptions(id,organization,offer_key,status,start_date,end_date,notes) VALUES(COALESCE(p_id::uuid,gen_random_uuid()),p_form->>'organization',p_form->>'offer_key',p_form->>'status',NULLIF(p_form->>'start_date','')::date,NULLIF(p_form->>'end_date','')::date,p_form->>'notes') ON CONFLICT(id) DO UPDATE SET organization=EXCLUDED.organization,offer_key=EXCLUDED.offer_key,status=EXCLUDED.status,start_date=EXCLUDED.start_date,end_date=EXCLUDED.end_date,notes=EXCLUDED.notes,updated_at=now() RETURNING id::text INTO result;
ELSE RAISE EXCEPTION 'Action inconnue'; END IF; RETURN result; END $$;
REVOKE ALL ON FUNCTION public.save_commercial(text,text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_commercial(text,text,jsonb) TO authenticated;
CREATE FUNCTION public.submit_commercial_request(p_form jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE email_value text:=lower(trim(p_form->>'email')); offer_value text:=p_form->>'offer_key'; BEGIN
IF email_value IS NULL OR email_value !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR length(email_value)>254 OR length(trim(p_form->>'organization')) NOT BETWEEN 2 AND 200 OR length(trim(p_form->>'contact_name')) NOT BETWEEN 2 AND 120 OR length(p_form->>'message')>2000 OR NOT COALESCE((p_form->>'consent')::boolean,false) THEN RAISE EXCEPTION 'Champs invalides'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.commercial_offers WHERE key=offer_value AND active) AND (offer_value NOT IN ('pro-essentiel','pro-business','pro-reseau','invest','invest-pro','institution','visibilite-evenement','visibilite-programme','visibilite-complete','partenariat-annuel') OR EXISTS(SELECT 1 FROM public.commercial_offers WHERE key=offer_value AND NOT active)) THEN RAISE EXCEPTION 'Offre indisponible'; END IF;
PERFORM pg_advisory_xact_lock(hashtext('commercial-intake'));
IF EXISTS(SELECT 1 FROM public.commercial_requests WHERE lower(email)=email_value AND created_at>now()-interval '1 hour') OR (SELECT count(*) FROM public.commercial_requests WHERE created_at>now()-interval '1 hour')>=50 THEN RAISE EXCEPTION 'Veuillez patienter avant une nouvelle demande'; END IF;
INSERT INTO public.commercial_requests(offer_key,kind,organization,contact_name,email,message) VALUES(offer_value,p_form->>'kind',trim(p_form->>'organization'),trim(p_form->>'contact_name'),email_value,COALESCE(p_form->>'message','')); END $$;
REVOKE ALL ON FUNCTION public.submit_commercial_request(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_commercial_request(jsonb) TO anon,authenticated;
REVOKE ALL ON FUNCTION public.commercial_audit_write() FROM PUBLIC;