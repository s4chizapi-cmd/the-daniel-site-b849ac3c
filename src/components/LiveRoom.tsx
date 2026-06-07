import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  LiveKitRoom,
  GridLayout,
  ParticipantTile,
  RoomAudioRenderer,
  ControlBar,
  useTracks,
  useParticipants,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import "@livekit/components-styles";
import { X, Send, Loader2, Users, MessageCircle, Heart, Smile, ThumbsUp, PartyPopper } from "lucide-react";
import { getLiveKitToken } from "@/lib/livekit.functions";
import { supabase } from "@/integrations/supabase/client";

interface LiveRoomProps {
  liveClassId: string;
  title: string;
  onClose: () => void;
}

type ChatMsg = {
  id: string;
  user_id: string;
  user_email: string | null;
  message: string;
  is_reaction: boolean;
  created_at: string;
};

const REACTIONS = [
  { emoji: "❤️", icon: Heart },
  { emoji: "👍", icon: ThumbsUp },
  { emoji: "🎉", icon: PartyPopper },
  { emoji: "😊", icon: Smile },
];

function VideoStage() {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false },
  );

  if (tracks.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <div className="text-center">
          <Loader2 className="mx-auto mb-3 animate-spin" size={32} />
          <p className="text-sm">Waiting for broadcaster to start the camera…</p>
        </div>
      </div>
    );
  }
  return (
    <GridLayout tracks={tracks} className="h-full">
      <ParticipantTile />
    </GridLayout>
  );
}

function ParticipantCount() {
  const participants = useParticipants();
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-bold text-foreground backdrop-blur">
      <Users size={12} /> {participants.length} watching
    </span>
  );
}

function ChatPanel({ liveClassId }: { liveClassId: string }) {
  const [input, setInput] = useState("");
  const [floatingReactions, setFloatingReactions] = useState<{ id: string; emoji: string }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: messages = [], refetch } = useQuery({
    queryKey: ["live_chat", liveClassId],
    queryFn: async () => {
      const { data } = await supabase
        .from("live_chat_messages")
        .select("*")
        .eq("live_class_id", liveClassId)
        .order("created_at", { ascending: true })
        .limit(200);
      return (data || []) as ChatMsg[];
    },
  });

  useEffect(() => {
    const ch = supabase
      .channel(`live_chat_${liveClassId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "live_chat_messages", filter: `live_class_id=eq.${liveClassId}` },
        (payload) => {
          const m = payload.new as ChatMsg;
          if (m.is_reaction) {
            const id = `${m.id}-${Math.random()}`;
            setFloatingReactions((r) => [...r, { id, emoji: m.message }]);
            setTimeout(() => setFloatingReactions((r) => r.filter((x) => x.id !== id)), 2500);
          }
          refetch();
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [liveClassId, refetch]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  const send = useMutation({
    mutationFn: async ({ text, reaction }: { text: string; reaction?: boolean }) => {
      const { data: userResp } = await supabase.auth.getUser();
      if (!userResp.user) throw new Error("Not signed in");
      const { error } = await supabase.from("live_chat_messages").insert({
        live_class_id: liveClassId,
        user_id: userResp.user.id,
        user_email: userResp.user.email,
        message: text,
        is_reaction: !!reaction,
      });
      if (error) throw error;
    },
  });

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <MessageCircle size={16} className="text-primary" />
        <h3 className="font-display text-sm font-bold">Live Chat</h3>
      </div>

      {/* Floating reactions */}
      <div className="pointer-events-none relative">
        {floatingReactions.map((r) => (
          <span
            key={r.id}
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-2xl animate-[float_2.5s_ease-out_forwards]"
            style={{ bottom: 0 }}
          >
            {r.emoji}
          </span>
        ))}
      </div>

      <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
        {messages.length === 0 && (
          <p className="text-center text-xs text-muted-foreground py-6">Be the first to say hi 👋</p>
        )}
        {messages
          .filter((m) => !m.is_reaction)
          .map((m) => (
            <div key={m.id} className="rounded-lg bg-secondary/50 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                {m.user_email?.split("@")[0] || "anon"}
              </p>
              <p className="text-sm text-foreground break-words">{m.message}</p>
            </div>
          ))}
      </div>

      {/* Reactions row */}
      <div className="flex items-center gap-1.5 border-t border-border px-3 py-2">
        {REACTIONS.map((r) => (
          <button
            key={r.emoji}
            onClick={() => send.mutate({ text: r.emoji, reaction: true })}
            className="rounded-full bg-secondary px-2.5 py-1 text-base transition hover:scale-110"
            aria-label={`react ${r.emoji}`}
          >
            {r.emoji}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const t = input.trim();
          if (!t) return;
          send.mutate({ text: t });
          setInput("");
        }}
        className="flex items-center gap-2 border-t border-border p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message…"
          maxLength={500}
          className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={!input.trim() || send.isPending}
          className="rounded-full bg-primary p-2 text-primary-foreground disabled:opacity-50"
        >
          <Send size={14} />
        </button>
      </form>

      <style>{`
        @keyframes float {
          0% { transform: translate(-50%, 0) scale(1); opacity: 1; }
          100% { transform: translate(-50%, -200px) scale(1.8); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

export default function LiveRoom({ liveClassId, title, onClose }: LiveRoomProps) {
  const getToken = useServerFn(getLiveKitToken);
  const { data, isLoading, error } = useQuery({
    queryKey: ["livekit_token", liveClassId],
    queryFn: () => getToken({ data: { liveClassId } }),
    staleTime: 1000 * 60 * 30,
    retry: false,
  });

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1 text-xs font-bold text-destructive">
            <span className="h-1.5 w-1.5 rounded-full bg-destructive animate-pulse" />
            LIVE
          </span>
          <h2 className="truncate font-display text-base font-bold">{title}</h2>
          {data?.isAdmin && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
              BROADCASTER
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
          aria-label="Close"
        >
          <X size={20} />
        </button>
      </div>

      {/* Body */}
      {isLoading && (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      )}
      {error && (
        <div className="flex flex-1 items-center justify-center p-6 text-center">
          <div>
            <p className="font-bold text-destructive">Could not join live class</p>
            <p className="mt-1 text-sm text-muted-foreground">{(error as Error).message}</p>
          </div>
        </div>
      )}
      {data && (
        <LiveKitRoom
          serverUrl={data.url}
          token={data.token}
          connect
          audio={data.isAdmin}
          video={data.isAdmin}
          className="flex flex-1 min-h-0"
          data-lk-theme="default"
        >
          <div className="flex flex-1 min-h-0">
            <div className="relative flex-1 bg-black">
              <div className="absolute right-3 top-3 z-10">
                <ParticipantCount />
              </div>
              <VideoStage />
              <RoomAudioRenderer />
              {data.isAdmin && (
                <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/80 to-transparent p-2">
                  <ControlBar
                    variation="minimal"
                    controls={{ microphone: true, camera: true, screenShare: true, leave: false, chat: false }}
                  />
                </div>
              )}
            </div>
            <aside className="hidden w-80 border-l border-border md:flex md:flex-col">
              <ChatPanel liveClassId={liveClassId} />
            </aside>
          </div>
        </LiveKitRoom>
      )}
    </div>
  );
}
