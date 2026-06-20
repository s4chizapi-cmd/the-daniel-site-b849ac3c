import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  LiveKitRoom,
  ParticipantTile,
  RoomAudioRenderer,
  ControlBar,
  useTracks,
  useParticipants,
  useLocalParticipant,
  useRoomContext,
} from "@livekit/components-react";
import { Track, VideoPresets, ScreenSharePresets, type RoomOptions } from "livekit-client";
import "@livekit/components-styles";
import {
  X, Send, Loader2, Users, MessageCircle, Heart, Smile, ThumbsUp, PartyPopper,
  Hand, Pin, Pause, Play, StopCircle, Radio, Trash2, Clock, MonitorUp,
  CheckCircle2, PanelRightClose, PanelRightOpen, Sparkles, Monitor, Volume2, MousePointerClick, ChevronDown, ChevronUp, Check
} from "lucide-react";
import { toast } from "sonner";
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
  recording_status: string;
  recording_started_at: string | null;
  recording_ended_at: string | null;
  recording_blob_url: string | null;
  recording_video_id: string | null;
  recording_error: string | null;
};

type CourseOption = { id: string; title: string };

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

function isBroadcasterTrack(trackRef: any) {
  const participant = trackRef?.participant;
  return participant?.attributes?.role === "broadcaster" || participant?.metadata?.includes("broadcaster");
}

function VideoStage({ paused, isAdmin }: { paused: boolean; isAdmin: boolean }) {
  const allTracks = useTracks(
    [
      { source: Track.Source.ScreenShare, withPlaceholder: false },
      { source: Track.Source.Camera, withPlaceholder: true },
    ],
    { onlySubscribed: false },
  );
  const tracks = allTracks.filter(isBroadcasterTrack);
  const primary = tracks.find((t: any) => t.source === Track.Source.ScreenShare) || tracks[0];
  const stageShape = primary?.source === Track.Source.Camera ? "max-w-[min(72vh,100%)] aspect-[9/16]" : "max-w-6xl aspect-video";

  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden bg-foreground p-2 sm:p-4">
      {!primary ? (
        <div className="flex h-full items-center justify-center text-background/70">
          <div className="text-center">
            <Loader2 className="mx-auto mb-3 animate-spin text-primary" size={32} />
            <p className="text-sm">Waiting for admin broadcast…</p>
            {isAdmin && <p className="mt-1 text-xs text-background/50">Turn on camera or screen share to start the class view.</p>}
          </div>
        </div>
      ) : (
        <div className={`relative w-full overflow-hidden rounded-xl border border-background/10 bg-foreground shadow-2xl ${stageShape}`}>
          <ParticipantTile trackRef={primary as never} className="h-full w-full [&_.lk-participant-name]:hidden" />
        </div>
      )}
      {paused && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-foreground/80 backdrop-blur-sm">
          <div className="text-center text-background">
            <Pause className="mx-auto mb-3 text-orange" size={48} />
            <p className="font-display text-xl font-bold">Broadcast Paused</p>
            <p className="mt-1 text-sm text-background/70">The instructor will resume shortly</p>
          </div>
        </div>
      )}
    </div>
  );
}

function ScreenShareChecklist() {
  const [open, setOpen] = useState(true);
  const steps = [
    { icon: Monitor, label: "Click the Screen Share icon in the bar below" },
    { icon: MousePointerClick, label: "Select 'Entire Screen' tab (not Window / Tab)" },
    { icon: Volume2, label: "Tick 'Share audio' checkbox" },
    { icon: CheckCircle2, label: "Click 'Share' — students will see your full laptop screen" },
  ];
  return (
    <div className="mx-3 mb-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
      <button onClick={() => setOpen((s) => !s)} className="flex w-full items-center justify-between">
        <div className="flex items-center gap-2">
          <MonitorUp size={16} className="text-primary" />
          <span className="text-sm font-bold text-primary">Screen-Share Preflight</span>
        </div>
        {open ? <ChevronUp size={16} className="text-primary" /> : <ChevronDown size={16} className="text-primary" />}
      </button>
      {open && (
        <ol className="mt-2 space-y-1.5 pl-1">
          {steps.map((s, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-foreground">
              <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{i + 1}</span>
              <s.icon size={14} className="mt-0.5 shrink-0 text-muted-foreground" />
              <span>{s.label}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function ParticipantCount() {
  const participants = useParticipants();
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1 text-xs font-bold text-foreground backdrop-blur">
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
    <span className="inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1 font-mono text-xs font-bold text-foreground backdrop-blur">
      <Clock size={12} /> {fmtElapsed(elapsed)}
    </span>
  );
}

function AdminRecorder({
  liveClassId,
  title,
  classState,
  onRecordingReady,
  onRecordingError,
}: {
  liveClassId: string;
  title: string;
  classState: ClassState;
  onRecordingReady: (blob: Blob) => void;
  onRecordingError: (message: string) => void;
}) {
  const room = useRoomContext();
  const { localParticipant, isCameraEnabled, isMicrophoneEnabled, isScreenShareEnabled } = useLocalParticipant();
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startedForRef = useRef<string | null>(null);

  useEffect(() => {
    if (!classState.is_live_now || classState.is_paused || startedForRef.current === classState.started_at) return;
    const tracks = localParticipant
      .getTrackPublications()
      .map((pub) => pub.track?.mediaStreamTrack)
      .filter((track): track is MediaStreamTrack => !!track && track.readyState === "live");
    if (tracks.length === 0 || typeof MediaRecorder === "undefined") return;

    const stream = new MediaStream(tracks);
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
      ? "video/webm;codecs=vp9,opus"
      : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType });
    recorderRef.current = recorder;
    chunksRef.current = [];
    startedForRef.current = classState.started_at || liveClassId;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onerror = () => onRecordingError("Recording failed in this browser session");
    recorder.onstop = () => {
      if (chunksRef.current.length === 0) return;
      onRecordingReady(new Blob(chunksRef.current, { type: mimeType }));
      chunksRef.current = [];
    };
    recorder.start(4000);
    void supabase.from("live_classes").update({
      recording_status: "recording",
      recording_started_at: new Date().toISOString(),
      recording_error: null,
    } as never).eq("id", liveClassId);
    toast.success(`Recording started for ${title}`);
  }, [classState.is_live_now, classState.is_paused, classState.started_at, isCameraEnabled, isMicrophoneEnabled, isScreenShareEnabled, liveClassId, localParticipant, onRecordingError, onRecordingReady, title]);

  useEffect(() => {
    if (!classState.ended_at || !recorderRef.current) return;
    const recorder = recorderRef.current;
    recorderRef.current = null;
    if (recorder.state !== "inactive") recorder.stop();
    void room.localParticipant.setCameraEnabled(false);
    void room.localParticipant.setMicrophoneEnabled(false);
    void room.localParticipant.setScreenShareEnabled(false);
  }, [classState.ended_at, room]);

  return null;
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
          if (deleted.id) queryClient.setQueryData<ChatMsg[]>(chatQueryKey, (old = []) => old.filter((m) => m.id !== deleted.id));
          else queryClient.invalidateQueries({ queryKey: chatQueryKey });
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
      const { error } = await supabase.from("live_chat_messages").delete().eq("live_class_id", liveClassId);
      if (error) throw error;
      queryClient.setQueryData<ChatMsg[]>(chatQueryKey, []);
    },
  });

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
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

      {isAdmin && raisedHands.length > 0 && (
        <div className="border-b border-orange/30 bg-orange/5 px-3 py-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-wide text-orange">🖐 {raisedHands.length} hand{raisedHands.length === 1 ? "" : "s"} raised</p>
            <button onClick={onLowerAll} className="text-[10px] font-bold text-orange/80 underline hover:text-orange">Lower all</button>
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {raisedHands.slice(0, 6).map((email, i) => (
              <span key={i} className="rounded-full bg-orange/15 px-2 py-0.5 text-[10px] font-medium text-orange">{email.split("@")[0]}</span>
            ))}
          </div>
        </div>
      )}

      <div className="pointer-events-none relative">
        {floatingReactions.map((r) => (
          <span key={r.id} className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-2xl animate-[float_2.5s_ease-out_forwards]" style={{ bottom: 0 }}>
            {r.emoji}
          </span>
        ))}
      </div>

      <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
        {messages.length === 0 && <p className="py-6 text-center text-xs text-muted-foreground">Be the first to say hi 👋</p>}
        {messages.filter((m) => !(m.is_reaction || m.msg_type === "reaction")).map((m) => {
          const isHand = m.msg_type === "hand_raise";
          const isSystem = m.msg_type === "system";
          if (isSystem) return <div key={m.id} className="text-center text-[11px] italic text-muted-foreground">· {m.message} ·</div>;
          return (
            <div key={m.id} className={`rounded-lg px-3 py-2 ${isHand ? "border border-orange/30 bg-orange/5" : "bg-secondary/50"}`}>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{isHand && "🖐 "}{m.user_email?.split("@")[0] || "student"}</p>
              <p className="break-words text-sm text-foreground">{m.message}</p>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 border-t border-border px-3 py-2">
        {REACTIONS.map((r) => (
          <button key={r.emoji} onClick={() => send.mutate({ text: r.emoji, type: "reaction" })} className="rounded-full bg-secondary px-2.5 py-1 text-base transition hover:scale-110" aria-label={`react ${r.emoji}`}>
            {r.emoji}
          </button>
        ))}
        {!isAdmin && (
          <button onClick={onRaiseHand} className="ml-auto inline-flex items-center gap-1 rounded-full bg-orange/15 px-2.5 py-1 text-xs font-bold text-orange hover:bg-orange/25">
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
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message…" maxLength={500} className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-primary" />
        <button type="submit" disabled={!input.trim() || send.isPending} className="rounded-full bg-primary p-2 text-primary-foreground disabled:opacity-50">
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

function AutoUploader({
  blob,
  liveClassId,
  title,
  courseId,
  onDone,
}: {
  blob: Blob;
  liveClassId: string;
  title: string;
  courseId: string | null;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const startedRef = useRef(false);
  const [progress, setProgress] = useState<"uploading" | "saved" | "failed">("uploading");
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    (async () => {
      try {
        if (!courseId) throw new Error("This live class has no linked course — cannot auto-save recording");

        const seriesPrefix = `${title} — Day`;
        const { count } = await supabase
          .from("recorded_videos")
          .select("id", { count: "exact", head: true })
          .eq("course_id", courseId)
          .ilike("title", `${seriesPrefix}%`);
        const dayNumber = (count || 0) + 1;
        const finalTitle = `${title} — Day ${dayNumber}`;

        const path = `recordings/${courseId}/${liveClassId}/day-${dayNumber}-${Date.now()}.webm`;
        const { error: uploadError } = await supabase.storage
          .from("videos")
          .upload(path, blob, { contentType: blob.type || "video/webm", upsert: false });
        if (uploadError) throw uploadError;

        const { data: video, error: insertError } = await supabase
          .from("recorded_videos")
          .insert({
            title: finalTitle,
            description: `Auto-recorded from live class on ${new Date().toLocaleDateString()}.`,
            category: "Live Recordings",
            course_id: courseId,
            video_url: `storage:videos/${path}`,
            source_live_class_id: liveClassId,
            recording_status: "ready",
            is_active: true,
            is_preview: false,
            sort_order: dayNumber,
          } as never)
          .select("id")
          .single();
        if (insertError) throw insertError;

        await supabase
          .from("live_classes")
          .update({
            recording_status: "uploaded",
            recording_video_id: (video as { id: string } | null)?.id,
            recording_ended_at: new Date().toISOString(),
            recording_blob_url: `storage:videos/${path}`,
            recording_error: null,
          } as never)
          .eq("id", liveClassId);

        queryClient.invalidateQueries({ queryKey: ["admin_videos"] });
        queryClient.invalidateQueries({ queryKey: ["user_recorded_videos"] });
        toast.success(`Recording saved as "${finalTitle}" ✅`);
        setProgress("saved");
        setTimeout(onDone, 1500);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Recording upload failed";
        toast.error(msg);
        setErrMsg(msg);
        setProgress("failed");
        await supabase
          .from("live_classes")
          .update({ recording_status: "failed", recording_error: msg } as never)
          .eq("id", liveClassId);
      }
    })();
  }, [blob, liveClassId, title, courseId, onDone, queryClient]);

  return (
    <div className="fixed inset-x-0 bottom-4 z-[130] flex justify-center px-4">
      <div className="flex items-center gap-3 rounded-full border border-border bg-background px-5 py-3 shadow-2xl">
        {progress === "uploading" && <><Loader2 size={16} className="animate-spin text-primary" /><span className="text-sm font-bold">Auto-uploading recording to course folder…</span></>}
        {progress === "saved" && <><CheckCircle2 size={16} className="text-accent" /><span className="text-sm font-bold text-accent">Recording saved ✅</span></>}
        {progress === "failed" && (
          <>
            <X size={16} className="text-destructive" />
            <span className="text-sm font-bold text-destructive">{errMsg || "Upload failed"}</span>
            <button onClick={onDone} className="ml-2 rounded-full bg-secondary px-3 py-1 text-xs font-bold">Dismiss</button>
          </>
        )}
      </div>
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

  const [classState, setClassState] = useState<ClassState>({
    is_live_now: false,
    is_paused: false,
    started_at: null,
    ended_at: null,
    pinned_message: null,
    recording_status: "idle",
    recording_started_at: null,
    recording_ended_at: null,
    recording_blob_url: null,
    recording_video_id: null,
    recording_error: null,
  });
  const [pinDraft, setPinDraft] = useState("");
  const [showPinForm, setShowPinForm] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([]);
  const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  const { data: liveClassDetails } = useQuery({
    queryKey: ["live_class_details", liveClassId],
    queryFn: async () => {
      const { data } = await supabase.from("live_classes").select("course_id").eq("id", liveClassId).maybeSingle();
      return data as { course_id: string | null } | null;
    },
  });
  const { data: courses = [] } = useQuery({
    queryKey: ["recording_course_options"],
    enabled: !!data?.isAdmin,
    queryFn: async () => {
      const { data } = await supabase.from("courses").select("id,title").eq("is_active", true).order("title");
      return (data || []) as CourseOption[];
    },
  });

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data: row } = await supabase
        .from("live_classes")
        .select("is_live_now,is_paused,started_at,ended_at,pinned_message,recording_status,recording_started_at,recording_ended_at,recording_blob_url,recording_video_id,recording_error")
        .eq("id", liveClassId)
        .maybeSingle();
      if (mounted && row) setClassState(row as ClassState);
    })();
    const ch = supabase
      .channel(`live_class_${liveClassId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "live_classes", filter: `id=eq.${liveClassId}` }, (payload) => setClassState(payload.new as ClassState))
      .subscribe();
    return () => {
      mounted = false;
      supabase.removeChannel(ch);
    };
  }, [liveClassId]);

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
      .on("postgres_changes", { event: "*", schema: "public", table: "live_chat_messages", filter: `live_class_id=eq.${liveClassId}` }, (payload) => {
        if (!mounted) return;
        const next = payload.new as ChatMsg | null;
        const old = payload.old as Partial<ChatMsg> | null;
        if (next?.msg_type === "hand_raise") setChatMessages((rows) => [next, ...rows.filter((m) => m.id !== next.id)].slice(0, 50));
        else if (old?.id) setChatMessages((rows) => rows.filter((m) => m.id !== old.id));
      })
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
  const updateClass = useMutation({
    mutationFn: async (patch: Partial<ClassState>) => {
      const { error } = await supabase.from("live_classes").update(patch as never).eq("id", liveClassId);
      if (error) throw error;
    },
  });

  const postSystem = async (text: string) => {
    const { data: userResp } = await supabase.auth.getUser();
    if (!userResp.user) return;
    await supabase.from("live_chat_messages").insert({ live_class_id: liveClassId, user_id: userResp.user.id, user_email: userResp.user.email, message: text, is_reaction: false, msg_type: "system" } as never);
  };

  const handleStart = async () => {
    await updateClass.mutateAsync({ is_live_now: true, is_paused: false, started_at: new Date().toISOString(), ended_at: null, recording_status: "arming", recording_error: null });
    await postSystem("Class started");
  };
  const handlePauseResume = async () => {
    const next = !classState.is_paused;
    await updateClass.mutateAsync({ is_paused: next });
    await postSystem(next ? "Broadcast paused" : "Broadcast resumed");
  };
  const handleEnd = async () => {
    if (!confirm("End this live class for everyone?")) return;
    await updateClass.mutateAsync({ is_live_now: false, is_paused: false, ended_at: new Date().toISOString(), recording_status: classState.recording_status === "recording" ? "processing" : classState.recording_status });
    await postSystem("Class ended");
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
    await supabase.from("live_chat_messages").insert({ live_class_id: liveClassId, user_id: userResp.user.id, user_email: userResp.user.email, message: "raised hand", is_reaction: false, msg_type: "hand_raise" } as never);
  };
  const lowerAllHands = async () => {
    await supabase.from("live_chat_messages").delete().eq("live_class_id", liveClassId).eq("msg_type", "hand_raise");
  };

  const roomOptions: RoomOptions = useMemo(() => ({
    adaptiveStream: true,
    dynacast: true,
    publishDefaults: {
      simulcast: true,
      videoSimulcastLayers: [VideoPresets.h360, VideoPresets.h720],
      screenShareEncoding: ScreenSharePresets.h1080fps15.encoding,
      videoCodec: "vp8",
    },
    videoCaptureDefaults: { resolution: VideoPresets.h720.resolution },
  }), []);


  const closeRoom = () => {
    if (isAdmin && classState.is_live_now) {
      toast.error("End the class before closing the broadcaster room");
      return;
    }
    if (isAdmin && classState.recording_status === "processing") {
      toast.error("Upload the recording before closing");
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-background">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${classState.is_paused ? "bg-orange/15 text-orange" : classState.is_live_now ? "bg-destructive/10 text-destructive" : "bg-secondary text-muted-foreground"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${classState.is_paused ? "bg-orange" : classState.is_live_now ? "bg-destructive animate-pulse" : "bg-muted-foreground"}`} />
            {classState.is_paused ? "PAUSED" : classState.is_live_now ? "LIVE" : "READY"}
          </span>
          <h2 className="truncate font-display text-base font-bold">{title}</h2>
          {isAdmin ? <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">ADMIN BROADCAST</span> : <span className="hidden rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent sm:inline-flex">CHAT ONLY</span>}
          {isAdmin && classState.recording_status !== "idle" && (
            <span className="hidden items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold uppercase text-muted-foreground sm:inline-flex">
              <Sparkles size={10} /> {classState.recording_status}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setChatOpen((s) => !s)} className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground md:hidden" aria-label="Toggle chat">
            {chatOpen ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
          </button>
          <button onClick={closeRoom} className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground" aria-label="Close"><X size={20} /></button>
        </div>
      </div>

      {classState.pinned_message && (
        <div className="flex items-start gap-2 border-b border-primary/20 bg-primary/5 px-4 py-2.5">
          <Pin size={14} className="mt-0.5 shrink-0 text-primary" />
          <p className="flex-1 text-sm text-foreground">{classState.pinned_message}</p>
          {isAdmin && <button onClick={handleUnpin} className="text-xs font-bold text-muted-foreground hover:text-destructive">Unpin</button>}
        </div>
      )}

      {isAdmin && showPinForm && (
        <div className="border-b border-border bg-secondary/30 px-4 py-3">
          <div className="flex gap-2">
            <input autoFocus value={pinDraft} onChange={(e) => setPinDraft(e.target.value)} placeholder="Type an announcement to pin…" maxLength={200} className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-primary" />
            <button onClick={handlePin} className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Pin</button>
            <button onClick={() => { setShowPinForm(false); setPinDraft(""); }} className="rounded-full border border-border px-3 py-2 text-sm font-bold">Cancel</button>
          </div>
        </div>
      )}

      {isLoading && <div className="flex flex-1 items-center justify-center"><Loader2 className="animate-spin text-primary" size={32} /></div>}
      {error && <div className="flex flex-1 items-center justify-center p-6 text-center"><div><p className="font-bold text-destructive">Could not join live class</p><p className="mt-1 text-sm text-muted-foreground">{(error as Error).message}</p></div></div>}
      {data && (
        <LiveKitRoom serverUrl={data.url} token={data.token} connect audio={isAdmin && !classState.is_paused} video={isAdmin && !classState.is_paused} options={roomOptions} className="flex flex-1 min-h-0" data-lk-theme="default">
          {isAdmin && (
            <AdminRecorder
              liveClassId={liveClassId}
              title={title}
              classState={classState}
              onRecordingReady={(blob) => setRecordingBlob(blob)}
              onRecordingError={(message) => updateClass.mutate({ recording_status: "failed", recording_error: message })}
            />
          )}
          <div className="flex flex-1 min-h-0 flex-col md:flex-row">
            <div className={`${chatOpen ? "hidden md:flex" : "flex"} relative min-h-0 flex-1 flex-col bg-foreground md:flex`}>
              <div className="absolute right-3 top-3 z-10 flex items-center gap-2"><LiveTimer startedAt={classState.started_at} /><ParticipantCount /></div>
              <VideoStage paused={classState.is_paused} isAdmin={isAdmin} />
              <RoomAudioRenderer />
              {isAdmin && (
                <div className="border-t border-background/10 bg-foreground px-3 py-2">
                  <div className="mb-2 flex flex-wrap items-center justify-center gap-2">
                    {!classState.is_live_now && (
                      <button onClick={handleStart} className="inline-flex items-center gap-1.5 rounded-full bg-destructive px-4 py-2 text-sm font-bold text-destructive-foreground hover:scale-105 transition"><Radio size={14} /> Go Live + Auto Record</button>
                    )}
                    {classState.is_live_now && (
                      <>
                        <button onClick={handlePauseResume} className="inline-flex items-center gap-1.5 rounded-full bg-orange px-4 py-2 text-sm font-bold text-primary-foreground hover:scale-105 transition">{classState.is_paused ? <><Play size={14}/> Resume</> : <><Pause size={14}/> Pause</>}</button>
                        <button onClick={handleEnd} className="inline-flex items-center gap-1.5 rounded-full bg-destructive px-4 py-2 text-sm font-bold text-destructive-foreground hover:scale-105 transition"><StopCircle size={14} /> End Class</button>
                      </>
                    )}
                    <button onClick={() => setShowPinForm((s) => !s)} className="inline-flex items-center gap-1.5 rounded-full bg-background/90 px-4 py-2 text-sm font-bold text-foreground hover:scale-105 transition"><Pin size={14} /> {classState.pinned_message ? "Update pin" : "Pin message"}</button>
                  </div>
                  <ScreenShareChecklist />
                  <div className="mx-auto max-w-2xl rounded-full bg-background/95 px-2 py-1">
                    <ControlBar variation="minimal" controls={{ microphone: true, camera: true, screenShare: true, leave: false, chat: false }} />
                  </div>
                  <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-background/70"><MonitorUp size={12} /> Students cannot turn on camera/mic — they only watch admin and chat.</p>
                </div>
              )}
            </div>
            <aside className={`${chatOpen ? "flex" : "hidden md:flex"} min-h-0 w-full flex-1 flex-col border-l border-border md:w-80 md:flex-none`}>
              <ChatPanel liveClassId={liveClassId} isAdmin={isAdmin} onRaiseHand={raiseHand} raisedHands={raisedHands} onLowerAll={lowerAllHands} />
            </aside>
          </div>
        </LiveKitRoom>
      )}
      {isAdmin && recordingBlob && (
        <AutoUploader blob={recordingBlob} liveClassId={liveClassId} title={title} courseId={liveClassDetails?.course_id || null} onDone={() => setRecordingBlob(null)} />
      )}
      {isAdmin && classState.recording_status === "uploaded" && !recordingBlob && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-[130] -translate-x-1/2 rounded-full border border-accent/30 bg-background px-4 py-2 text-sm font-bold text-accent shadow-lg"><CheckCircle2 size={14} className="mr-1 inline" /> Recording saved for enrolled students</div>
      )}
    </div>
  );
}