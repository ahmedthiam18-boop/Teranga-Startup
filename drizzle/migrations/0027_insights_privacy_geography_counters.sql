ALTER TABLE public.entrepreneur_profiles ADD COLUMN department text NOT NULL DEFAULT '' CHECK (length(department)<=80), ADD COLUMN commune text NOT NULL DEFAULT '' CHECK (length(commune)<=80);
CREATE TABLE public.insights_daily_counters(day date NOT NULL, metric text NOT NULL CHECK(metric IN ('page_views','opportunity_views')), n bigint NOT NULL DEFAULT 0 CHECK(n>=0), PRIMARY KEY(day,metric));
GRANT SELECT ON public.insights_daily_counters TO authenticated;
GRANT ALL ON public.insights_daily_counters TO service_role;
ALTER TABLE public.insights_daily_counters ENABLE ROW LEVEL SECURITY;
CREATE POLICY insights_admin_read ON public.insights_daily_counters FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE FUNCTION public.record_insights_view(p_metric text,p_opportunity uuid DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF p_metric NOT IN ('page_views','opportunity_views') OR p_metric IS NULL THEN RAISE EXCEPTION 'Mesure invalide'; END IF;
IF p_metric='opportunity_views' AND NOT EXISTS(SELECT 1 FROM public.opportunities WHERE id=p_opportunity AND status='published') THEN RETURN; END IF;
INSERT INTO public.insights_daily_counters(day,metric,n) VALUES ((now() AT TIME ZONE 'UTC')::date,p_metric,1) ON CONFLICT(day,metric) DO UPDATE SET n=LEAST(insights_daily_counters.n+1,1000000);
END $$;
REVOKE ALL ON FUNCTION public.record_insights_view(text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_insights_view(text,uuid) TO service_role;
CREATE FUNCTION public.insights_mask(p_value jsonb) RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$ DECLARE result jsonb; BEGIN
CASE jsonb_typeof(p_value)
WHEN 'number' THEN RETURN CASE WHEN (p_value::text)::numeric>0 AND (p_value::text)::numeric<3 THEN 'null'::jsonb ELSE p_value END;
WHEN 'object' THEN SELECT coalesce(jsonb_object_agg(key,public.insights_mask(value)),'{}') INTO result FROM jsonb_each(p_value); RETURN result;
WHEN 'array' THEN SELECT coalesce(jsonb_agg(public.insights_mask(value)),'[]') INTO result FROM jsonb_array_elements(p_value); RETURN result;
ELSE RETURN p_value; END CASE; END $$;
REVOKE ALL ON FUNCTION public.insights_mask(jsonb) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.insights_summary_v2(p_from date,p_to date,p_region text DEFAULT NULL,p_sector text DEFAULT NULL,p_role text DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$ DECLARE r jsonb; geo jsonb; traffic jsonb; BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès réservé aux administrateurs'; END IF;
IF length(coalesce(p_region,''))>80 OR length(coalesce(p_sector,''))>80 OR (p_role IS NOT NULL AND p_role NOT IN ('entrepreneur','startup','investor','partner')) THEN RAISE EXCEPTION 'Filtres invalides'; END IF;
r:=public.insights_summary(p_from,p_to,p_region,p_sector,p_role);
WITH u AS (SELECT e.* FROM public.entrepreneur_profiles e JOIN public.profiles p ON p.id=e.user_id WHERE p.created_at<(p_to+1)::timestamptz AND (p_region IS NULL OR e.region=p_region) AND (p_sector IS NULL OR e.sector=p_sector) AND (p_role IS NULL OR p.role::text=p_role)) SELECT jsonb_build_object('by_department',(SELECT coalesce(jsonb_object_agg(k,CASE WHEN n<3 THEN NULL ELSE n END),'{}') FROM (SELECT department k,count(*) n FROM u WHERE department<>'' GROUP BY department) a),'by_commune',(SELECT coalesce(jsonb_object_agg(k,CASE WHEN n<3 THEN NULL ELSE n END),'{}') FROM (SELECT commune k,count(*) n FROM u WHERE commune<>'' GROUP BY commune) a)) INTO geo;
IF (r#>>'{overview,entrepreneur_profiles}')::int<3 THEN r:=jsonb_set(r,'{profile_completeness,avg_pct}','null'); END IF;
SELECT jsonb_build_object('page_views',coalesce(sum(n) FILTER(WHERE metric='page_views'),0),'opportunity_views',coalesce(sum(n) FILTER(WHERE metric='opportunity_views'),0),'started_on',min(day)) INTO traffic FROM public.insights_daily_counters WHERE day BETWEEN p_from AND p_to;
RETURN public.insights_mask(r||geo)||jsonb_build_object('traffic',traffic);
END $$;
REVOKE ALL ON FUNCTION public.insights_summary_v2(date,date,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.insights_summary_v2(date,date,text,text,text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.insights_summary(date,date,text,text,text) FROM authenticated;
COMMENT ON FUNCTION public.insights_summary(date,date,text,text,text) IS 'DEPRECATED: use insights_summary_v2 for suppression of small groups';