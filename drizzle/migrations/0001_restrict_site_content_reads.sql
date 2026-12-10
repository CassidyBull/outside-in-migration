DROP POLICY IF EXISTS "Anyone reads site content" ON public.site_content;
DROP POLICY IF EXISTS "Signed-in read site content" ON public.site_content;
CREATE POLICY "Anyone reads storefront content" ON public.site_content FOR SELECT TO anon USING (id = 'site');
CREATE POLICY "Signed-in read site content" ON public.site_content FOR SELECT TO authenticated USING (id = 'site' OR (select public.has_role((select auth.uid()), 'admin')));