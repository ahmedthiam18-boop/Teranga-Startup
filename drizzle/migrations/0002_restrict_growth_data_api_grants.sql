REVOKE ALL ON TABLE public.growth_tasks, public.growth_content, public.growth_calendar_items, public.growth_campaigns, public.growth_approvals, public.growth_audit_logs, public.growth_integrations, public.growth_settings, public.growth_metrics FROM anon;
REVOKE ALL ON TABLE public.growth_tasks, public.growth_content, public.growth_calendar_items, public.growth_campaigns, public.growth_approvals, public.growth_audit_logs, public.growth_integrations, public.growth_settings, public.growth_metrics FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON public.growth_tasks, public.growth_content, public.growth_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.growth_calendar_items TO authenticated;
GRANT SELECT, INSERT ON public.growth_campaigns, public.growth_metrics TO authenticated;
GRANT SELECT ON public.growth_approvals, public.growth_audit_logs, public.growth_integrations TO authenticated;
REVOKE ALL ON FUNCTION public.growth_decide(uuid,text,text), public.growth_platform_counts() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.growth_decide(uuid,text,text), public.growth_platform_counts() TO authenticated;