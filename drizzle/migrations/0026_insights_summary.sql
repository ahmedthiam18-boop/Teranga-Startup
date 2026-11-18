CREATE FUNCTION public.insights_summary(p_from date, p_to date, p_region text DEFAULT NULL, p_sector text DEFAULT NULL, p_role text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE r jsonb; t_from timestamptz := p_from::timestamptz; t_to timestamptz := (p_to + 1)::timestamptz;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès réservé aux administrateurs'; END IF;
  IF p_from IS NULL OR p_to IS NULL OR p_to < p_from OR p_to - p_from > 1100 THEN RAISE EXCEPTION 'Période invalide'; END IF;
  WITH u AS (
    SELECT p.id, p.role::text AS role, p.created_at, e.user_id IS NOT NULL AS has_ep, e.sector, e.stage, e.region,
      (CASE WHEN e.user_id IS NULL THEN 0 ELSE
        ((e.sector<>'')::int + (e.stage<>'')::int + (e.region<>'')::int + (length(e.description)>=20)::int + (e.website IS NOT NULL AND e.website<>'')::int) END) AS filled
    FROM profiles p LEFT JOIN entrepreneur_profiles e ON e.user_id = p.id
    WHERE (p_role IS NULL OR p.role::text = p_role)
      AND (p_region IS NULL OR e.region = p_region)
      AND (p_sector IS NULL OR e.sector = p_sector)
  ), act AS (
    SELECT user_id, at FROM (
      SELECT user_id, created_at at FROM favorites
      UNION ALL SELECT user_id, updated_at FROM applications
      UNION ALL SELECT user_id, completed_at FROM learning_progress
      UNION ALL SELECT user_id, updated_at FROM entrepreneur_diagnostics) x
    WHERE user_id IN (SELECT id FROM u)
  ), active AS (
    SELECT user_id, count(DISTINCT date_trunc('day', at)) days FROM act WHERE at >= t_from AND at < t_to GROUP BY user_id
  )
  SELECT jsonb_build_object(
    'overview', jsonb_build_object(
      'accounts_total', (SELECT count(*) FROM u WHERE created_at < t_to),
      'accounts_new', (SELECT count(*) FROM u WHERE created_at >= t_from AND created_at < t_to),
      'accounts_prev', (SELECT count(*) FROM u WHERE created_at >= t_from - (t_to - t_from) AND created_at < t_from),
      'entrepreneur_profiles', (SELECT count(*) FROM u WHERE has_ep),
      'active_users', (SELECT count(*) FROM active),
      'returning_users', (SELECT count(*) FROM active WHERE days >= 2)),
    'by_role', (SELECT coalesce(jsonb_object_agg(role, CASE WHEN n<3 THEN NULL ELSE n END),'{}') FROM (SELECT role, count(*) n FROM u GROUP BY role) s),
    'by_sector', (SELECT coalesce(jsonb_object_agg(sector, CASE WHEN n<3 THEN NULL ELSE n END),'{}') FROM (SELECT sector, count(*) n FROM u WHERE has_ep GROUP BY sector) s),
    'by_region', (SELECT coalesce(jsonb_object_agg(region, CASE WHEN n<3 THEN NULL ELSE n END),'{}') FROM (SELECT region, count(*) n FROM u WHERE has_ep GROUP BY region) s),
    'by_stage', (SELECT coalesce(jsonb_object_agg(stage, CASE WHEN n<3 THEN NULL ELSE n END),'{}') FROM (SELECT stage, count(*) n FROM u WHERE has_ep GROUP BY stage) s),
    'signups_by_month', (SELECT coalesce(jsonb_object_agg(m, n),'{}') FROM (SELECT to_char(created_at,'YYYY-MM') m, count(*) n FROM u WHERE created_at >= t_from AND created_at < t_to GROUP BY 1) s),
    'profile_completeness', jsonb_build_object(
      'complete', (SELECT count(*) FROM u WHERE has_ep AND filled = 5),
      'partial', (SELECT count(*) FROM u WHERE has_ep AND filled < 5),
      'avg_pct', (SELECT round(avg(filled) * 20) FROM u WHERE has_ep)),
    'diagnostics_completed', (SELECT count(*) FROM entrepreneur_diagnostics WHERE status='completed' AND user_id IN (SELECT id FROM u)),
    'organizations', (SELECT coalesce(jsonb_object_agg(status, n),'{}') FROM (SELECT status, count(*) n FROM ecosystem_organizations WHERE p_region IS NULL OR region = p_region GROUP BY status) s),
    'proposals', (SELECT coalesce(jsonb_object_agg(status, n),'{}') FROM (SELECT status, count(*) n FROM ecosystem_proposals WHERE created_at >= t_from AND created_at < t_to GROUP BY status) s),
    'opportunities', jsonb_build_object(
      'published', (SELECT count(*) FROM opportunities WHERE status='published' AND (p_region IS NULL OR region = p_region) AND (p_sector IS NULL OR sector = p_sector)),
      'favorites', (SELECT count(*) FROM favorites WHERE created_at >= t_from AND created_at < t_to AND user_id IN (SELECT id FROM u)),
      'applications_by_status', (SELECT coalesce(jsonb_object_agg(status, n),'{}') FROM (SELECT status::text, count(*) n FROM applications WHERE created_at >= t_from AND created_at < t_to AND user_id IN (SELECT id FROM u) GROUP BY status) s),
      'submitted_in_period', (SELECT count(*) FROM applications a JOIN opportunities o ON o.id = a.opportunity_id WHERE a.submitted_at >= t_from AND a.submitted_at < t_to AND o.status='published' AND a.user_id IN (SELECT id FROM u))),
    'learning', jsonb_build_object(
      'active_learners', (SELECT count(DISTINCT user_id) FROM learning_progress WHERE completed_at >= t_from AND completed_at < t_to AND user_id IN (SELECT id FROM u)),
      'lessons_completed', (SELECT count(*) FROM learning_progress WHERE completed_at >= t_from AND completed_at < t_to AND user_id IN (SELECT id FROM u)),
      'by_course', (SELECT coalesce(jsonb_object_agg(course_slug, jsonb_build_object('lessons', n, 'learners', CASE WHEN l<3 THEN NULL ELSE l END)),'{}') FROM (SELECT course_slug, count(*) n, count(DISTINCT user_id) l FROM learning_progress WHERE completed_at >= t_from AND completed_at < t_to AND user_id IN (SELECT id FROM u) GROUP BY 1) s)),
    'commercial', jsonb_build_object(
      'requests', (SELECT coalesce(jsonb_object_agg(kind, n),'{}') FROM (SELECT kind, count(*) n FROM commercial_requests WHERE created_at >= t_from AND created_at < t_to GROUP BY kind) s),
      'subscriptions', (SELECT coalesce(jsonb_object_agg(status, n),'{}') FROM (SELECT status, count(*) n FROM commercial_subscriptions GROUP BY status) s),
      'subscriptions_by_offer', (SELECT coalesce(jsonb_object_agg(offer_key, n),'{}') FROM (SELECT offer_key, count(*) n FROM commercial_subscriptions WHERE status='actif' GROUP BY offer_key) s),
      'trials', jsonb_build_object(
        'requested', (SELECT count(*) FROM commercial_trials WHERE requested_at >= t_from AND requested_at < t_to),
        'activated', (SELECT count(*) FROM commercial_trials WHERE started_at >= t_from AND started_at < t_to),
        'expired', (SELECT count(*) FROM commercial_trials WHERE status='expire' OR (status='actif' AND ends_at <= now())),
        'converted', (SELECT count(*) FROM commercial_trials WHERE converted_at >= t_from AND converted_at < t_to)),
      'confirmed_payments', 0)
  ) INTO r;
  RETURN r;
END $$;
REVOKE ALL ON FUNCTION public.insights_summary(date,date,text,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.insights_summary(date,date,text,text,text) TO authenticated;