-- Single public metadata record; no secrets or private contact data.
CREATE TABLE public.about_config (
 id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
 location text NOT NULL DEFAULT 'Noida, INDIA',
 tagline text NOT NULL DEFAULT 'Who I Am',
 years_exp text NOT NULL DEFAULT '7+',
 focus_area text NOT NULL DEFAULT 'Android · Kotlin',
 pillars jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(pillars) = 'array'),
 apps_shipped text NOT NULL DEFAULT '—',
 downloads text NOT NULL DEFAULT '—',
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.about_config ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.about_config FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.about_config TO anon, authenticated;
GRANT UPDATE (location, tagline, years_exp, focus_area, pillars, updated_at) ON public.about_config TO authenticated;
CREATE POLICY public_read_about_config ON public.about_config FOR SELECT TO anon, authenticated USING (id = 1);
CREATE POLICY editor_update_about_config ON public.about_config FOR UPDATE TO authenticated USING (id = 1 AND public.can_edit_content()) WITH CHECK (id = 1 AND public.can_edit_content());
INSERT INTO public.about_config (id, pillars) VALUES (1, '[{"title":"Growth","desc":"Constant learning and exploring new paradigms."},{"title":"Focus","desc":"Deep work on efficiency and precision in every layer built."},{"title":"Craft","desc":"Discipline and dedication in every single line of code."}]'::jsonb);
DROP POLICY public_read_content ON public.content_entries;
CREATE POLICY public_read_content ON public.content_entries FOR SELECT TO anon, authenticated USING ((approved IS TRUE AND deleted_at IS NULL) OR ((SELECT auth.uid()) IS NOT NULL AND public.can_edit_content()));
