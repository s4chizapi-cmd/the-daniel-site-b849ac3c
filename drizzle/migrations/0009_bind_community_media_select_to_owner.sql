DROP POLICY IF EXISTS "Community members can view attached media" ON storage.objects;

CREATE POLICY "Users can view own community media or admins can view any"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'community-media'
  AND (
    (storage.foldername(name))[1] = (SELECT auth.uid()::text)
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  )
);