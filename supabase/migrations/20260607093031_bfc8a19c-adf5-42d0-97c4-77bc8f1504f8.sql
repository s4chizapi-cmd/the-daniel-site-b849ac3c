-- live_classes: drop public read, allow only admins + enrolled users
DROP POLICY IF EXISTS "Live classes viewable by everyone" ON public.live_classes;
CREATE POLICY "Admins can view all live classes"
  ON public.live_classes FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Enrolled users can view their live classes"
  ON public.live_classes FOR SELECT
  TO authenticated
  USING (
    course_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.enrollments e
      WHERE e.user_id = auth.uid() AND e.course_id = live_classes.course_id
    )
  );

-- recorded_videos: drop public read, allow only admins + enrolled users
DROP POLICY IF EXISTS "Videos viewable by everyone" ON public.recorded_videos;
CREATE POLICY "Admins can view all recorded videos"
  ON public.recorded_videos FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Enrolled users can view their recorded videos"
  ON public.recorded_videos FOR SELECT
  TO authenticated
  USING (
    course_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.enrollments e
      WHERE e.user_id = auth.uid() AND e.course_id = recorded_videos.course_id
    )
  );

-- Storage: restrict mutations to admins on the two private buckets
DROP POLICY IF EXISTS "Authenticated users can upload videos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update videos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete videos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload course materials" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update course materials" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete course materials" ON storage.objects;

CREATE POLICY "Admins can upload videos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'videos' AND public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can update videos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'videos' AND public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can delete videos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'videos' AND public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can upload course materials"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'course-materials' AND public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can update course materials"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'course-materials' AND public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can delete course materials"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'course-materials' AND public.has_role(auth.uid(), 'admin'::public.app_role));