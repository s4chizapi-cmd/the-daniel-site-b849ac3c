CREATE TABLE public.course_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL,
  title text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.course_modules TO authenticated;
GRANT ALL ON public.course_modules TO service_role;
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "enrolled read modules" ON public.course_modules FOR SELECT TO authenticated USING (
  public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.enrollments e WHERE e.user_id = auth.uid() AND e.course_id = course_modules.course_id));
CREATE POLICY "admin manage modules" ON public.course_modules FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX course_modules_course ON public.course_modules(course_id, sort_order);

ALTER TABLE public.recorded_videos ADD COLUMN module_id uuid REFERENCES public.course_modules(id) ON DELETE SET NULL;
ALTER TABLE public.recorded_videos ADD COLUMN lesson_type text NOT NULL DEFAULT 'video';
ALTER TABLE public.recorded_videos ADD COLUMN reading_content text;
CREATE INDEX recorded_videos_module ON public.recorded_videos(module_id, sort_order);