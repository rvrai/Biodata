-- Apply ONLY after the new frontend that treats mascot as a non-page
-- feature is published. The previous live frontend renders unknown
-- section types as placeholder content. Existing rows remain unchanged.
BEGIN;
LOCK TABLE public.sections IN SHARE ROW EXCLUSIVE MODE;
INSERT INTO public.sections (id,name,section_type,is_visible,"order")
SELECT coalesce(max(id),0)+1,'Pet Mascot','mascot',true,coalesce(max("order"),0)+1
FROM public.sections
ON CONFLICT (section_type) DO NOTHING;
SELECT setval(pg_get_serial_sequence('public.sections','id'), (SELECT max(id) FROM public.sections),true);
COMMIT;
