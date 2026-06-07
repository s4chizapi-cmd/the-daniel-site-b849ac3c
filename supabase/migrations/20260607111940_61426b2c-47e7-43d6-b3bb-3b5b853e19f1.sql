
CREATE TABLE public.live_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  live_class_id uuid NOT NULL REFERENCES public.live_classes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  user_email text,
  message text NOT NULL,
  is_reaction boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_live_chat_messages_class ON public.live_chat_messages(live_class_id, created_at);

GRANT SELECT, INSERT ON public.live_chat_messages TO authenticated;
GRANT ALL ON public.live_chat_messages TO service_role;

ALTER TABLE public.live_chat_messages ENABLE ROW LEVEL SECURITY;

-- Anyone enrolled in the class's course (or admin) can read messages
CREATE POLICY "Enrolled and admins can read chat"
ON public.live_chat_messages FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::app_role)
  OR EXISTS (
    SELECT 1 FROM public.live_classes lc
    JOIN public.enrollments e ON e.course_id = lc.course_id
    WHERE lc.id = live_chat_messages.live_class_id
      AND e.user_id = auth.uid()
  )
);

-- Same audience can post; user_id must be self
CREATE POLICY "Enrolled and admins can post chat"
ON public.live_chat_messages FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR EXISTS (
      SELECT 1 FROM public.live_classes lc
      JOIN public.enrollments e ON e.course_id = lc.course_id
      WHERE lc.id = live_chat_messages.live_class_id
        AND e.user_id = auth.uid()
    )
  )
);

CREATE POLICY "Admins can delete chat"
ON public.live_chat_messages FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

ALTER PUBLICATION supabase_realtime ADD TABLE public.live_chat_messages;
ALTER TABLE public.live_chat_messages REPLICA IDENTITY FULL;
