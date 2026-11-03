CREATE OR REPLACE FUNCTION public.save_admin_opportunity(p_id uuid, p_form jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE v_id uuid; v_criteria jsonb := p_form->'criteria';
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs' USING ERRCODE = '42501';
  END IF;
  IF jsonb_typeof(v_criteria) IS DISTINCT FROM 'array' OR jsonb_array_length(v_criteria) > 30 THEN
    RAISE EXCEPTION 'Liste de critères invalide';
  END IF;
  IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_criteria) c WHERE jsonb_typeof(c) <> 'string') THEN
    RAISE EXCEPTION 'Critère invalide';
  END IF;
  IF p_id IS NULL THEN
    INSERT INTO public.opportunities(title, organization, type, sector, region, summary, amount_text, deadline, official_url, source, verified_at, status)
    VALUES (trim(p_form->>'title'), trim(p_form->>'organization'), (p_form->>'type')::public.opportunity_type,
      coalesce(p_form->>'sector',''), p_form->>'region', p_form->>'summary', nullif(p_form->>'amount_text',''),
      nullif(p_form->>'deadline','')::date, nullif(p_form->>'official_url',''), p_form->>'source',
      nullif(p_form->>'verified_at','')::timestamptz, 'draft') RETURNING id INTO v_id;
  ELSE
    SELECT id INTO v_id FROM public.opportunities WHERE id = p_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Opportunité introuvable'; END IF;
    UPDATE public.opportunities SET title = trim(p_form->>'title'), organization = trim(p_form->>'organization'),
      type = (p_form->>'type')::public.opportunity_type, sector = coalesce(p_form->>'sector',''), region = p_form->>'region',
      summary = p_form->>'summary', amount_text = nullif(p_form->>'amount_text',''), deadline = nullif(p_form->>'deadline','')::date,
      official_url = nullif(p_form->>'official_url',''), source = p_form->>'source', verified_at = nullif(p_form->>'verified_at','')::timestamptz
    WHERE id = v_id;
  END IF;
  DELETE FROM public.opportunity_criteria WHERE opportunity_id = v_id;
  INSERT INTO public.opportunity_criteria(opportunity_id, label, position)
  SELECT v_id, trim(value), (ordinality - 1)::integer FROM jsonb_array_elements_text(v_criteria) WITH ORDINALITY;
  RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION public.save_admin_opportunity(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_admin_opportunity(uuid, jsonb) TO authenticated;
COMMENT ON FUNCTION public.save_admin_opportunity(uuid, jsonb) IS 'Admin-only atomic opportunity and criteria save; invoker preserves RLS; row lock serializes criteria replacement.';