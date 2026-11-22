DO $$
DECLARE definition text;
BEGIN
 SELECT pg_get_functiondef('public.save_growth_proposal(uuid,jsonb,integer)'::regprocedure) INTO definition;
 IF position('''LinkedIn'',''Facebook'',''Instagram''' in definition)=0 THEN RAISE EXCEPTION 'Unexpected Growth channel validation'; END IF;
 definition:=replace(definition,'''LinkedIn'',''Facebook'',''Instagram''','''LinkedIn'',''Facebook'',''Instagram'',''TikTok''');
 EXECUTE definition;
END $$;
ALTER TABLE public.growth_tasks ADD CONSTRAINT growth_tiktok_video_only CHECK (channel <> 'TikTok' OR format = 'Reel') NOT VALID;
COMMENT ON CONSTRAINT growth_tiktok_video_only ON public.growth_tasks IS 'TikTok short-video scripts only. Story, carousel and native post support is not verified; no social connector exists.';
REVOKE ALL ON FUNCTION public.save_growth_proposal(uuid,jsonb,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_growth_proposal(uuid,jsonb,integer) TO authenticated;