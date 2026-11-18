DROP POLICY IF EXISTS "Public can read course cover images" ON storage.objects;

ALTER POLICY "Admins can read private course materials"
ON storage.objects
TO authenticated
USING (
  bucket_id = 'course-materials'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);
