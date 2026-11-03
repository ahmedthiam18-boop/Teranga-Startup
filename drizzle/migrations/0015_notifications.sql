-- Notifications privées par utilisateur. Réversible : DROP TRIGGER application_event_notify ON public.application_events; DROP FUNCTION public.application_event_notify(); DROP FUNCTION public.sync_my_notifications(); DROP TABLE public.notifications;
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('application','opportunity','deadline')),
  title text NOT NULL CHECK (char_length(title) <= 200),
  message text NOT NULL CHECK (char_length(message) <= 1000),
  link text NOT NULL CHECK (link ~ '^/[a-z]'),
  dedupe_key text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, dedupe_key)
);
CREATE INDEX notifications_user_created ON public.notifications (user_id, created_at DESC);
REVOKE ALL ON public.notifications FROM anon, authenticated;
GRANT SELECT ON public.notifications TO authenticated;
GRANT UPDATE (read_at) ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lire ses notifications" ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Marquer ses notifications" ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Alertes de candidature issues des vrais événements de statut enregistrés côté serveur.
CREATE FUNCTION public.application_event_notify() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_owner uuid; v_title text; v_label text;
BEGIN
  IF NEW.to_status NOT IN ('submitted','under_review','accepted','rejected','withdrawn') THEN RETURN NEW; END IF;
  SELECT a.user_id, CASE WHEN o.status = 'published' THEN o.title END
    INTO v_owner, v_title
    FROM applications a JOIN opportunities o ON o.id = a.opportunity_id
    WHERE a.id = NEW.application_id;
  IF v_owner IS NULL THEN RETURN NEW; END IF;
  v_label := CASE NEW.to_status WHEN 'submitted' THEN 'soumise' WHEN 'under_review' THEN 'en cours d''étude'
    WHEN 'accepted' THEN 'acceptée' WHEN 'rejected' THEN 'refusée' ELSE 'retirée' END;
  INSERT INTO notifications (user_id, category, title, message, link, dedupe_key)
  VALUES (v_owner, 'application', 'Candidature ' || v_label,
    'Votre candidature' || COALESCE(' « ' || left(v_title, 150) || ' »', '') || ' est maintenant ' || v_label || '.',
    '/mes-candidatures/' || NEW.application_id, 'app_event:' || NEW.id)
  ON CONFLICT (user_id, dedupe_key) DO NOTHING;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.application_event_notify() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER application_event_notify AFTER INSERT ON public.application_events
  FOR EACH ROW EXECUTE FUNCTION public.application_event_notify();

-- Alertes calculées à l'ouverture de l'espace, uniquement pour l'appelant, idempotentes.
CREATE FUNCTION public.sync_my_notifications() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_count integer := 0; v_n integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentification requise' USING ERRCODE = '42501'; END IF;
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = v_uid) THEN RETURN 0; END IF;

  -- Nouvelles opportunités : publiées, vérifiées depuis 30 jours, non échues ; correspondance
  -- positive sur secteur ou région renseignés, et aucun désaccord sur les champs renseignés.
  INSERT INTO notifications (user_id, category, title, message, link, dedupe_key)
  SELECT v_uid, 'opportunity', 'Nouvelle opportunité : ' || left(o.title, 150),
    'Correspond à votre profil (' || concat_ws(', ',
       CASE WHEN o.sector <> '' THEN 'secteur ' || o.sector END,
       CASE WHEN o.region <> '' THEN 'zone ' || o.region END)
    || '). Vérifiez les critères d''éligibilité sur la fiche.',
    '/opportunites/' || o.id, 'opp_match:' || o.id
  FROM opportunities o
  JOIN entrepreneur_profiles ep ON ep.user_id = v_uid
  CROSS JOIN LATERAL (SELECT lower(trim(o.sector)) os, lower(trim(ep.sector)) ps,
                             lower(trim(o.region)) orr, lower(trim(ep.region)) pr) n
  WHERE o.status = 'published' AND o.verified_at IS NOT NULL
    AND o.verified_at >= now() - interval '30 days'
    AND (o.deadline IS NULL OR o.deadline >= current_date)
    AND (n.os = '' OR (n.ps <> '' AND (position(n.ps in n.os) > 0 OR position(n.os in n.ps) > 0)))
    AND (n.orr = '' OR n.orr IN ('sénégal','senegal','national') OR (n.pr <> '' AND (position(n.pr in n.orr) > 0 OR position(n.orr in n.pr) > 0)))
    AND ((n.os <> '' AND n.ps <> '') OR (n.orr NOT IN ('', 'sénégal','senegal','national') AND n.pr <> ''))
  ON CONFLICT (user_id, dedupe_key) DO NOTHING;
  GET DIAGNOSTICS v_n = ROW_COUNT; v_count := v_count + v_n;

  -- Échéances : favoris et brouillons de candidature, date limite réelle dans 0 à 14 jours ;
  -- un rappel par palier (J-14, J-7, J-1).
  INSERT INTO notifications (user_id, category, title, message, link, dedupe_key)
  SELECT v_uid, 'deadline',
    CASE WHEN d.days = 0 THEN 'Date limite aujourd''hui' ELSE 'Date limite dans ' || d.days || ' jour' || CASE WHEN d.days > 1 THEN 's' ELSE '' END END,
    '« ' || left(o.title, 150) || ' » se clôture le ' || to_char(o.deadline, 'DD/MM/YYYY') || '.',
    '/opportunites/' || o.id,
    'deadline:' || o.id || ':' || CASE WHEN d.days <= 1 THEN 1 WHEN d.days <= 7 THEN 7 ELSE 14 END
  FROM opportunities o
  CROSS JOIN LATERAL (SELECT (o.deadline - current_date) AS days) d
  WHERE o.status = 'published' AND o.deadline IS NOT NULL AND d.days BETWEEN 0 AND 14
    AND (EXISTS (SELECT 1 FROM favorites f WHERE f.user_id = v_uid AND f.opportunity_id = o.id)
      OR EXISTS (SELECT 1 FROM applications a WHERE a.user_id = v_uid AND a.opportunity_id = o.id AND a.status = 'draft'))
  ON CONFLICT (user_id, dedupe_key) DO NOTHING;
  GET DIAGNOSTICS v_n = ROW_COUNT; v_count := v_count + v_n;
  RETURN v_count;
END $$;
REVOKE ALL ON FUNCTION public.sync_my_notifications() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_my_notifications() TO authenticated;