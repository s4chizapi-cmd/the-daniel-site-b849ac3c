DROP POLICY IF EXISTS "Authenticated users can view community media" ON storage.objects;

CREATE POLICY "Community members can view attached media"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'community-media'
  AND (
    (storage.foldername(name))[1] = (SELECT auth.uid()::text)
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
    OR (
      NOT EXISTS (SELECT 1 FROM public.banned_users b WHERE b.user_id = auth.uid())
      AND EXISTS (SELECT 1 FROM public.community_messages m WHERE m.media_url = name)
    )
  )
);