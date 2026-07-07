
-- Drop the overly-permissive SELECT policies
DROP POLICY IF EXISTS "Authenticated users can read videos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can read course materials" ON storage.objects;

-- Videos: admins + enrolled users only. Path shape: recordings/<course_id>/<...>
CREATE POLICY "Enrolled users can read course videos"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'videos'
  AND (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR (
      (storage.foldername(name))[1] = 'recordings'
      AND EXISTS (
        SELECT 1 FROM public.enrollments e
        WHERE e.user_id = auth.uid()
          AND e.course_id::text = (storage.foldername(name))[2]
      )
    )
  )
);

-- Course covers stay publicly readable (used on landing/course cards).
CREATE POLICY "Public can read course cover images"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (
  bucket_id = 'course-materials'
  AND (storage.foldername(name))[1] = 'courses'
);

-- All other course-materials paths (e.g. live_classes/*): admins only over Data API.
-- Enrolled users receive these via signed URLs generated server-side.
CREATE POLICY "Admins can read private course materials"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'course-materials'
  AND (storage.foldername(name))[1] <> 'courses'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);
