CREATE POLICY "Authenticated users can read course materials"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'course-materials');

CREATE POLICY "Authenticated users can upload course materials"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'course-materials');

CREATE POLICY "Authenticated users can update course materials"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'course-materials');

CREATE POLICY "Authenticated users can delete course materials"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'course-materials');

CREATE POLICY "Authenticated users can read videos"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'videos');

CREATE POLICY "Authenticated users can upload videos"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'videos');

CREATE POLICY "Authenticated users can update videos"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'videos');

CREATE POLICY "Authenticated users can delete videos"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'videos');