
ALTER TABLE public.live_classes
  ADD COLUMN IF NOT EXISTS started_at timestamptz,
  ADD COLUMN IF NOT EXISTS ended_at timestamptz,
  ADD COLUMN IF NOT EXISTS is_paused boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS pinned_message text;

ALTER TABLE public.live_chat_messages
  ADD COLUMN IF NOT EXISTS msg_type text NOT NULL DEFAULT 'chat';

ALTER PUBLICATION supabase_realtime ADD TABLE public.live_classes;
ALTER TABLE public.live_classes REPLICA IDENTITY FULL;
