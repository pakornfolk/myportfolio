CREATE TABLE IF NOT EXISTS public.visitor_sessions (
  session_id TEXT PRIMARY KEY,
  ref_tag TEXT NOT NULL DEFAULT 'direct',
  device_type TEXT NOT NULL DEFAULT 'Desktop',
  entry_path TEXT NOT NULL DEFAULT '/',
  projects_viewed JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_visitor_sessions_created ON public.visitor_sessions (created_at DESC);

ALTER TABLE public.visitor_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Auth read visitors" ON public.visitor_sessions;
CREATE POLICY "Auth read visitors" ON public.visitor_sessions FOR SELECT USING (auth.role() = 'authenticated');

CREATE OR REPLACE FUNCTION public.get_visit_stats()
RETURNS JSONB LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'total', (SELECT COUNT(*) FROM public.visitor_sessions),
    'active', (SELECT COUNT(*) FROM public.visitor_sessions WHERE last_seen_at > NOW() - INTERVAL '2 minutes')
  );
$$;

CREATE OR REPLACE FUNCTION public.track_visit(
  p_session_id TEXT, p_ref_tag TEXT DEFAULT 'direct', p_device TEXT DEFAULT 'Desktop', p_path TEXT DEFAULT '/', p_project TEXT DEFAULT NULL
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE clean_ref TEXT := COALESCE(NULLIF(LEFT(TRIM(p_ref_tag), 48), ''), 'direct');
BEGIN
  IF p_session_id IS NULL OR LENGTH(TRIM(p_session_id)) < 4 THEN RETURN public.get_visit_stats(); END IF;
  INSERT INTO public.visitor_sessions (session_id, ref_tag, device_type, entry_path, projects_viewed)
  VALUES (LEFT(TRIM(p_session_id), 80), clean_ref, COALESCE(NULLIF(LEFT(TRIM(p_device), 24), ''), 'Desktop'), COALESCE(NULLIF(LEFT(TRIM(p_path), 120), ''), '/'),
    CASE WHEN NULLIF(TRIM(p_project), '') IS NOT NULL THEN jsonb_build_array(LEFT(TRIM(p_project), 80)) ELSE '[]'::jsonb END)
  ON CONFLICT (session_id) DO UPDATE SET
    last_seen_at = NOW(),
    ref_tag = CASE WHEN visitor_sessions.ref_tag = 'direct' AND clean_ref <> 'direct' THEN clean_ref ELSE visitor_sessions.ref_tag END,
    projects_viewed = CASE
      WHEN NULLIF(TRIM(p_project), '') IS NOT NULL AND NOT (visitor_sessions.projects_viewed @> jsonb_build_array(LEFT(TRIM(p_project), 80)))
      THEN visitor_sessions.projects_viewed || jsonb_build_array(LEFT(TRIM(p_project), 80))
      ELSE visitor_sessions.projects_viewed
    END;
  RETURN public.get_visit_stats();
END;
$$;
GRANT EXECUTE ON FUNCTION public.get_visit_stats(), public.track_visit(TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';
