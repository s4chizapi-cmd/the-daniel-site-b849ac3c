import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import {
  X, Send, Loader2, Users, MessageCircle, Heart, Smile, ThumbsUp, PartyPopper,
  Hand, Pin, Pause, Play, StopCircle, Radio, Trash2, Clock,
} from "lucide-react";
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
  msg_type?: string;
  created_at: string;
};

type ClassState = {
  is_live_now: boolean;
  is_paused: boolean;
  started_at: string | null;
  ended_at: string | null;
  pinned_message: string | null;
};

const REACTIONS = [
  { emoji: "❤️", Icon: Heart },
  { emoji: "👍", Icon: ThumbsUp },
  { emoji: "🎉", Icon: PartyPopper },
  { emoji: "😊", Icon: Smile },
];

function fmtElapsed(ms: number): string {
  if (ms < 0) ms = 0;
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

function VideoStage({ paused }: { paused: boolean }) {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false },
  );

  return (
    <div className="relative h-full">
      {tracks.length === 0 ? (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          <div className="text-center">
            <Loader2 className="mx-auto mb-3 animate-spin" size={32} />
            <p className="text-sm">Waiting for broadcaster to start the camera…</p>
          </div>
        </div>
      ) : (
        <GridLayout tracks={tracks} className="h-full">
          <ParticipantTile />
        </GridLayout>
      )}
      {paused && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="text-center">
            <Pause className="mx-auto mb-3 text-orange" size={48} />
            <p className="font-display text-xl font-bold text-white">Broadcast Paused</p>
            <p className="mt-1 text-sm text-white/70">The instructor will resume shortly</p>
          </div>
        </div>
      )}
    </div>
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

function LiveTimer({ startedAt }: { startedAt: string | null }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  if (!startedAt) return null;
  const elapsed = now - new Date(startedAt).getTime();
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 font-mono text-xs font-bold text-foreground backdrop-blur">
      <Clock size={12} /> {fmtElapsed(elapsed)}
    </span>
  );
}

function ChatPanel({
  liveClassId,
  isAdmin,
  onRaiseHand,
  raisedHands,
  onLowerAll,
}: {
  liveClassId: string;
  isAdmin: boolean;
  onRaiseHand: () => void;
  raisedHands: string[];
  onLowerAll: () => void;
}) {
  const [input, setInput] = useState("");
  const [floatingReactions, setFloatingReactions] = useState<{ id: string; emoji: string }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const chatQueryKey = ["live_chat", liveClassId];

  const { data: messages = [] } = useQuery({
    queryKey: chatQueryKey,
    queryFn: async () => {
      const { data } = await supabase
        .from("live_chat_messages")
        .select("id,user_id,user_email,message,is_reaction,msg_type,created_at")
        .eq("live_class_id", liveClassId)
        .order("created_at", { ascending: false })
        .limit(120);
      return ((data || []) as ChatMsg[]).reverse();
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
          if (m.is_reaction || m.msg_type === "reaction") {
            const id = `${m.id}-${Math.random()}`;
            setFloatingReactions((r) => [...r.slice(-8), { id, emoji: m.message }]);
            setTimeout(() => setFloatingReactions((r) => r.filter((x) => x.id !== id)), 2500);
          }
          queryClient.setQueryData<ChatMsg[]>(chatQueryKey, (old = []) => [...old.slice(-119), m]);
        },
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "live_chat_messages", filter: `live_class_id=eq.${liveClassId}` },
        (payload) => {
          const deleted = payload.old as Partial<ChatMsg>;
          if (deleted.id) {
            queryClient.setQueryData<ChatMsg[]>(chatQueryKey, (old = []) => old.filter((m) => m.id !== deleted.id));
          } else {
            queryClient.invalidateQueries({ queryKey: chatQueryKey });
          }
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [liveClassId, queryClient]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  const send = useMutation({
    mutationFn: async ({ text, type }: { text: string; type?: string }) => {
      const { data: userResp } = await supabase.auth.getUser();
      if (!userResp.user) throw new Error("Not signed in");
      const isReaction = type === "reaction";
      const { error } = await supabase.from("live_chat_messages").insert({
        live_class_id: liveClassId,
        user_id: userResp.user.id,
        user_email: userResp.user.email,
        message: text,
        is_reaction: isReaction,
        msg_type: type || "chat",
      } as never);
      if (error) throw error;
    },
  });

  const clearChat = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("live_chat_messages")
        .delete()
        .eq("live_class_id", liveClassId);
      if (error) throw error;
      queryClient.setQueryData<ChatMsg[]>(chatQueryKey, []);
    },
  });

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageCircle size={16} className="text-primary" />
          <h3 className="font-display text-sm font-bold">Live Chat</h3>
        </div>
        {isAdmin && (
          <button
            onClick={() => {
              if (confirm("Clear all chat messages?")) clearChat.mutate();
            }}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-destructive"
            title="Clear chat"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {/* Raised hands strip (admin only) */}
      {isAdmin && raisedHands.length > 0 && (
        <div className="border-b border-orange/30 bg-orange/5 px-3 py-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-wide text-orange">
              🖐 {raisedHands.length} hand{raisedHands.length === 1 ? "" : "s"} raised
            </p>
            <button
              onClick={onLowerAll}
              className="text-[10px] font-bold text-orange/80 underline hover:text-orange"
            >
              Lower all
            </button>
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {raisedHands.slice(0, 6).map((email, i) => (
              <span key={i} className="rounded-full bg-orange/15 px-2 py-0.5 text-[10px] font-medium text-orange">
                {email.split("@")[0]}
              </span>
            ))}
          </div>
        </div>
      )}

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
          .filter((m) => !(m.is_reaction || m.msg_type === "reaction"))
          .map((m) => {
            const isHand = m.msg_type === "hand_raise";
            const isSystem = m.msg_type === "system";
            if (isSystem) {
              return (
                <div key={m.id} className="text-center text-[11px] italic text-muted-foreground">
                  · {m.message} ·
                </div>
              );
            }
            return (
              <div
                key={m.id}
                className={`rounded-lg px-3 py-2 ${
                  isHand ? "border border-orange/30 bg-orange/5" : "bg-secondary/50"
                }`}
              >
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                  {isHand && "🖐 "}
                  {m.user_email?.split("@")[0] || "anon"}
                </p>
                <p className="text-sm text-foreground break-words">{m.message}</p>
              </div>
            );
          })}
      </div>

      {/* Reactions + hand raise row */}
      <div className="flex items-center gap-1.5 border-t border-border px-3 py-2">
        {REACTIONS.map((r) => (
          <button
            key={r.emoji}
            onClick={() => send.mutate({ text: r.emoji, type: "reaction" })}
            className="rounded-full bg-secondary px-2.5 py-1 text-base transition hover:scale-110"
            aria-label={`react ${r.emoji}`}
          >
            {r.emoji}
          </button>
        ))}
        {!isAdmin && (
          <button
            onClick={onRaiseHand}
            className="ml-auto inline-flex items-center gap-1 rounded-full bg-orange/15 px-2.5 py-1 text-xs font-bold text-orange hover:bg-orange/25"
          >
            <Hand size={12} /> Raise
          </button>
        )}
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

  // Class state (pause / pin / started_at) — live via realtime
  const [classState, setClassState] = useState<ClassState>({
    is_live_now: false, is_paused: false, started_at: null, ended_at: null, pinned_message: null,
  });
  const [pinDraft, setPinDraft] = useState("");
  const [showPinForm, setShowPinForm] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([]);

  // Initial fetch + realtime for live_classes row
  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data: row } = await supabase
        .from("live_classes")
        .select("is_live_now,is_paused,started_at,ended_at,pinned_message")
        .eq("id", liveClassId)
        .maybeSingle();
      if (mounted && row) setClassState(row as ClassState);
    })();
    const ch = supabase
      .channel(`live_class_${liveClassId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "live_classes", filter: `id=eq.${liveClassId}` },
        (payload) => setClassState(payload.new as ClassState),
      )
      .subscribe();
    return () => {
      mounted = false;
      supabase.removeChannel(ch);
    };
  }, [liveClassId]);

  // Subscribe to chat to compute raised hands list (admin needs it at the room level)
  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data: rows } = await supabase
        .from("live_chat_messages")
        .select("id,user_id,user_email,message,is_reaction,msg_type,created_at")
        .eq("live_class_id", liveClassId)
        .eq("msg_type", "hand_raise")
        .order("created_at", { ascending: false })
        .limit(50);
      if (mounted) setChatMessages((rows || []) as ChatMsg[]);
    })();
    const ch = supabase
      .channel(`live_hands_${liveClassId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "live_chat_messages", filter: `live_class_id=eq.${liveClassId}` },
        (payload) => {
          if (!mounted) return;
          const next = payload.new as ChatMsg | null;
          const old = payload.old as Partial<ChatMsg> | null;
          if (next?.msg_type === "hand_raise") {
            setChatMessages((rows) => [next, ...rows.filter((m) => m.id !== next.id)].slice(0, 50));
          } else if (old?.id) {
            setChatMessages((rows) => rows.filter((m) => m.id !== old.id));
          }
        },
      )
      .subscribe();
    return () => {
      mounted = false;
      supabase.removeChannel(ch);
    };
  }, [liveClassId]);

  const raisedHands = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const m of chatMessages) {
      if (m.msg_type !== "hand_raise") continue;
      const email = m.user_email || m.user_id;
      if (seen.has(email)) continue;
      seen.add(email);
      out.push(email);
      if (out.length >= 20) break;
    }
    return out;
  }, [chatMessages]);

  const isAdmin = !!data?.isAdmin;

  // Admin controls
  const updateClass = useMutation({
    mutationFn: async (patch: Partial<ClassState>) => {
      const { error } = await supabase
        .from("live_classes")
        .update(patch as never)
        .eq("id", liveClassId);
      if (error) throw error;
    },
  });

  const postSystem = async (text: string) => {
    const { data: userResp } = await supabase.auth.getUser();
    if (!userResp.user) return;
    await supabase.from("live_chat_messages").insert({
      live_class_id: liveClassId,
      user_id: userResp.user.id,
      user_email: userResp.user.email,
      message: text,
      is_reaction: false,
      msg_type: "system",
    } as never);
  };

  const handleStart = async () => {
    await updateClass.mutateAsync({
      is_live_now: true, is_paused: false,
      started_at: new Date().toISOString(), ended_at: null,
    });
    await postSystem("Class started");
  };
  const handlePauseResume = async () => {
    const next = !classState.is_paused;
    await updateClass.mutateAsync({ is_paused: next });
    await postSystem(next ? "Broadcast paused" : "Broadcast resumed");
  };
  const handleEnd = async () => {
    if (!confirm("End this live class for everyone?")) return;
    await updateClass.mutateAsync({
      is_live_now: false, is_paused: false,
      ended_at: new Date().toISOString(),
    });
    await postSystem("Class ended");
    onClose();
  };
  const handlePin = async () => {
    const text = pinDraft.trim();
    await updateClass.mutateAsync({ pinned_message: text || null });
    setShowPinForm(false);
    setPinDraft("");
  };
  const handleUnpin = () => updateClass.mutate({ pinned_message: null });

  const raiseHand = async () => {
    const { data: userResp } = await supabase.auth.getUser();
    if (!userResp.user) return;
    await supabase.from("live_chat_messages").insert({
      live_class_id: liveClassId,
      user_id: userResp.user.id,
      user_email: userResp.user.email,
      message: "raised hand",
      is_reaction: false,
      msg_type: "hand_raise",
    } as never);
  };

  const lowerAllHands = async () => {
    await supabase
      .from("live_chat_messages")
      .delete()
      .eq("live_class_id", liveClassId)
      .eq("msg_type", "hand_raise");
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            classState.is_paused
              ? "bg-orange/15 text-orange"
              : "bg-destructive/10 text-destructive"
          }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${
              classState.is_paused ? "bg-orange" : "bg-destructive animate-pulse"
            }`} />
            {classState.is_paused ? "PAUSED" : "LIVE"}
          </span>
          <h2 className="truncate font-display text-base font-bold">{title}</h2>
          {isAdmin && (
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

      {/* Pinned announcement */}
      {classState.pinned_message && (
        <div className="flex items-start gap-2 border-b border-primary/20 bg-primary/5 px-4 py-2.5">
          <Pin size={14} className="mt-0.5 shrink-0 text-primary" />
          <p className="flex-1 text-sm text-foreground">{classState.pinned_message}</p>
          {isAdmin && (
            <button
              onClick={handleUnpin}
              className="text-xs font-bold text-muted-foreground hover:text-destructive"
            >
              Unpin
            </button>
          )}
        </div>
      )}

      {/* Admin pin form */}
      {isAdmin && showPinForm && (
        <div className="border-b border-border bg-secondary/30 px-4 py-3">
          <div className="flex gap-2">
            <input
              autoFocus
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value)}
              placeholder="Type an announcement to pin…"
              maxLength={200}
              className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-primary"
            />
            <button
              onClick={handlePin}
              className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
            >
              Pin
            </button>
            <button
              onClick={() => { setShowPinForm(false); setPinDraft(""); }}
              className="rounded-full border border-border px-3 py-2 text-sm font-bold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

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
          audio={isAdmin && !classState.is_paused}
          video={isAdmin && !classState.is_paused}
          className="flex flex-1 min-h-0"
          data-lk-theme="default"
        >
          <div className="flex flex-1 min-h-0">
            <div className="relative flex-1 bg-black">
              {/* Top-right overlay: viewers + timer */}
              <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
                <LiveTimer startedAt={classState.started_at} />
                <ParticipantCount />
              </div>

              <VideoStage paused={classState.is_paused} />
              <RoomAudioRenderer />

              {/* Admin control deck */}
              {isAdmin && (
                <div className="absolute inset-x-0 bottom-0 z-10 space-y-2 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-3">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {!classState.started_at && (
                      <button
                        onClick={handleStart}
                        className="inline-flex items-center gap-1.5 rounded-full bg-destructive px-4 py-2 text-sm font-bold text-destructive-foreground hover:scale-105 transition"
                      >
                        <Radio size={14} /> Go Live
                      </button>
                    )}
                    {classState.started_at && (
                      <>
                        <button
                          onClick={handlePauseResume}
                          className="inline-flex items-center gap-1.5 rounded-full bg-orange px-4 py-2 text-sm font-bold text-white hover:scale-105 transition"
                        >
                          {classState.is_paused ? <><Play size={14}/> Resume</> : <><Pause size={14}/> Pause</>}
                        </button>
                        <button
                          onClick={handleEnd}
                          className="inline-flex items-center gap-1.5 rounded-full bg-destructive px-4 py-2 text-sm font-bold text-destructive-foreground hover:scale-105 transition"
                        >
                          <StopCircle size={14} /> End Class
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => setShowPinForm((s) => !s)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-background/90 px-4 py-2 text-sm font-bold text-foreground hover:scale-105 transition"
                    >
                      <Pin size={14} /> {classState.pinned_message ? "Update pin" : "Pin message"}
                    </button>
                  </div>
                  <ControlBar
                    variation="minimal"
                    controls={{ microphone: true, camera: true, screenShare: true, leave: false, chat: false }}
                  />
                </div>
              )}
            </div>
            <aside className="hidden w-80 border-l border-border md:flex md:flex-col">
              <ChatPanel
                liveClassId={liveClassId}
                isAdmin={isAdmin}
                onRaiseHand={raiseHand}
                raisedHands={raisedHands}
                onLowerAll={lowerAllHands}
              />
            </aside>
          </div>
        </LiveKitRoom>
      )}
    </div>
  );
}
