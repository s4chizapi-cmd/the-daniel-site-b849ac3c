CREATE INDEX IF NOT EXISTS idx_courses_active_created_at ON public.courses (is_active, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_recorded_videos_active_created_at ON public.recorded_videos (is_active, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_youtube_videos_active_created_at ON public.youtube_videos (is_active, created_at ASC);