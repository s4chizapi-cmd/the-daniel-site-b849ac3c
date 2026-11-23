-- 1. Community messages table
CREATE TABLE public.community_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  sender_name TEXT NOT NULL,
  sender_avatar TEXT,
  is_admin BOOLEAN NOT NULL DEFAULT false,
  content TEXT,
  media_url TEXT,
  media_type TEXT,
  media_name TEXT,
  reply_to_id UUID REFERENCES public.community_messages(id) ON DELETE SET NULL,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT community_messages_has_content CHECK (
    (content IS NOT NULL AND length(trim(content)) > 0)
    OR (media_url IS NOT NULL AND length(trim(media_url)) > 0)
  )
);

CREATE INDEX idx_community_messages_created_at ON public.community_messages (created_at DESC);
CREATE INDEX idx_community_messages_pinned ON public.community_messages (is_pinned) WHERE is_pinned = true;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.community_messages TO authenticated;
GRANT ALL ON public.community_messages TO service_role;

ALTER TABLE public.community_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read community messages"
  ON public.community_messages
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Non-banned authenticated users can send community messages"
  ON public.community_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND NOT EXISTS (
      SELECT 1 FROM public.banned_users b WHERE b.user_id = auth.uid()
    )
    AND (
      is_admin = false OR public.has_role(auth.uid(), 'admin')
    )
  );

CREATE POLICY "Admins can pin or update community messages"
  ON public.community_messages
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can delete own messages or admins can delete any"
  ON public.community_messages
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id OR public.has_role(auth.uid(), 'admin')
  );

-- 2. Community reactions table
CREATE TABLE public.community_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES public.community_messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  emoji TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (message_id, user_id, emoji)
);

CREATE INDEX idx_community_reactions_message_id ON public.community_reactions (message_id);

GRANT SELECT, INSERT, DELETE ON public.community_reactions TO authenticated;
GRANT ALL ON public.community_reactions TO service_role;

ALTER TABLE public.community_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read community reactions"
  ON public.community_reactions
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Non-banned authenticated users can add reactions"
  ON public.community_reactions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND NOT EXISTS (
      SELECT 1 FROM public.banned_users b WHERE b.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can remove own reactions"
  ON public.community_reactions
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- 3. Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_reactions;

-- 4. Storage policies for community-media bucket
CREATE POLICY "Authenticated users can view community media"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'community-media');

CREATE POLICY "Non-banned authenticated users can upload community media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'community-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND NOT EXISTS (
      SELECT 1 FROM public.banned_users b WHERE b.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own community media or admins can delete any"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'community-media'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.has_role(auth.uid(), 'admin')
    )
  );