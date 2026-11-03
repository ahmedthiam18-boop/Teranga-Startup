CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Calcul interne pour un utilisateur donné ; jamais appelable par les clients.
CREATE OR REPLACE FUNCTION public.sync_notifications_for(p_uid uuid) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_count integer := 0; v_n integer;
BEGIN
  IF p_uid IS NULL OR NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_uid) THEN RETURN 0; END IF;

  INSERT INTO notifications (user_id, category, title, message, link, dedupe_key)
  SELECT p_uid, 'opportunity', 'Nouvelle opportunité : ' || left(o.title, 150),
    'Correspond à votre profil (' || concat_ws(', ',
       CASE WHEN o.sector <> '' THEN 'secteur ' || o.sector END,
       CASE WHEN o.region <> '' THEN 'zone ' || o.region END)
    || '). Vérifiez les critères d''éligibilité sur la fiche.',
    '/opportunites/' || o.id, 'opp_match:' || o.id
  FROM opportunities o
  JOIN entrepreneur_profiles ep ON ep.user_id = p_uid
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

  -- Échéances : une ligne par opportunité (favori OU candidature active), jamais si acceptée.
  INSERT INTO notifications (user_id, category, title, message, link, dedupe_key)
  SELECT p_uid, 'deadline',
    CASE WHEN d.days = 0 THEN 'Date limite aujourd''hui' ELSE 'Date limite dans ' || d.days || ' jour' || CASE WHEN d.days > 1 THEN 's' ELSE '' END END,
    '« ' || left(o.title, 150) || ' » se clôture le ' || to_char(o.deadline, 'DD/MM/YYYY') || '.',
    '/opportunites/' || o.id,
    'deadline:' || o.id || ':' || CASE WHEN d.days <= 1 THEN 1 WHEN d.days <= 7 THEN 7 ELSE 14 END
  FROM opportunities o
  CROSS JOIN LATERAL (SELECT (o.deadline - current_date) AS days) d
  WHERE o.status = 'published' AND o.deadline IS NOT NULL AND d.days BETWEEN 0 AND 14
    AND NOT EXISTS (SELECT 1 FROM applications a WHERE a.user_id = p_uid AND a.opportunity_id = o.id AND a.status = 'accepted')
    AND (EXISTS (SELECT 1 FROM favorites f WHERE f.user_id = p_uid AND f.opportunity_id = o.id)
      OR EXISTS (SELECT 1 FROM applications a WHERE a.user_id = p_uid AND a.opportunity_id = o.id
                 AND a.status IN ('draft','submitted','under_review')))
  ON CONFLICT (user_id, dedupe_key) DO NOTHING;
  GET DIAGNOSTICS v_n = ROW_COUNT; v_count := v_count + v_n;
  RETURN v_count;
END $$;
REVOKE ALL ON FUNCTION public.sync_notifications_for(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.sync_my_notifications() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentification requise' USING ERRCODE = '42501'; END IF;
  RETURN public.sync_notifications_for(auth.uid());
END $$;
REVOKE ALL ON FUNCTION public.sync_my_notifications() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_my_notifications() TO authenticated;

-- Tâche quotidienne : tous les utilisateurs, idempotente grâce à (user_id, dedupe_key).
CREATE OR REPLACE FUNCTION public.sync_all_notifications() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r record; v_total integer := 0;
BEGIN
  FOR r IN SELECT id FROM profiles LOOP
    v_total := v_total + public.sync_notifications_for(r.id);
  END LOOP;
  RETURN v_total;
END $$;
REVOKE ALL ON FUNCTION public.sync_all_notifications() FROM PUBLIC, anon, authenticated;