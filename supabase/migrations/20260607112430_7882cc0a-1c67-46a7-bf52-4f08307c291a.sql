
ALTER TABLE public.recorded_videos
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_recorded_videos_category ON public.recorded_videos(course_id, category, sort_order);
