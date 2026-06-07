ALTER TABLE public.live_classes
  ADD COLUMN IF NOT EXISTS recording_status text NOT NULL DEFAULT 'idle',
  ADD COLUMN IF NOT EXISTS recording_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS recording_ended_at timestamptz,
  ADD COLUMN IF NOT EXISTS recording_blob_url text,
  ADD COLUMN IF NOT EXISTS recording_video_id uuid,
  ADD COLUMN IF NOT EXISTS recording_error text;

ALTER TABLE public.recorded_videos
  ADD COLUMN IF NOT EXISTS source_live_class_id uuid REFERENCES public.live_classes(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS recording_status text NOT NULL DEFAULT 'ready';

CREATE INDEX IF NOT EXISTS idx_live_classes_recording_status ON public.live_classes(recording_status);
CREATE INDEX IF NOT EXISTS idx_recorded_videos_source_live_class_id ON public.recorded_videos(source_live_class_id);