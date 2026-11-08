import { lazy, Suspense, useEffect, useState, useTransition } from "react";
import { Radio, Clock, FileText, Calendar, CheckCircle2 } from "lucide-react";
const LiveRoom = lazy(() => import("@/components/JitsiRoom"));

interface Cls {
  id: string;
  title: string;
  description?: string | null;
  class_type: string;
  schedule_date?: string | null;
  schedule_time?: string | null;
  scheduled_at?: string | null;
  spots?: string | null;
  meeting_link?: string | null;
  pdf_url?: string | null;
  is_live_now?: boolean | null;
  thumbnail_url?: string | null;
}

type State = "live" | "waiting" | "scheduled" | "ended" | "open";

function deriveState(cls: Cls): { state: State; msLeft: number } {
  if (cls.is_live_now) return { state: "live", msLeft: 0 };
  if (cls.scheduled_at) {
    const start = new Date(cls.scheduled_at).getTime();
    const now = Date.now();
    const diff = start - now;
    // Auto-transition: once scheduled time arrives, go LIVE (2hr window)
    if (diff <= 0 && diff > -2 * 60 * 60 * 1000) return { state: "live", msLeft: 0 };
    if (diff <= 0) return { state: "ended", msLeft: 0 };
    return { state: "scheduled", msLeft: diff };
  }
  if (cls.class_type === "Live") return { state: "live", msLeft: 0 };
  return { state: "open", msLeft: 0 };
}


function formatCountdown(ms: number): string {
  if (ms <= 0) return "Starting any moment";
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

function CountdownDigits({ msLeft }: { msLeft: number }) {
  const s = Math.max(0, Math.floor(msLeft / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const Cell = ({ v, label }: { v: number; label: string }) => (
    <div className="flex flex-col items-center">
      <span className="font-display text-2xl sm:text-3xl font-black tabular-nums text-foreground tracking-tight">
        {v.toString().padStart(2, "0")}
      </span>
      <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground mt-0.5">{label}</span>
    </div>
  );
  const Sep = () => <span className="font-display text-2xl sm:text-3xl font-black text-primary/40 -mt-3">:</span>;
  return (
    <div className="mt-2 flex items-center justify-center gap-2 sm:gap-3">
      {d > 0 && (<><Cell v={d} label="Days" /><Sep /></>)}
      <Cell v={h} label="Hours" />
      <Sep />
      <Cell v={m} label="Mins" />
      <Sep />
      <Cell v={sec} label="Secs" />
    </div>
  );
}


export default function LiveJoinCard({ cls }: { cls: Cls }) {
  const [tick, setTick] = useState(0);
  const [joined, setJoined] = useState(false);
  const [isPending, startTransition] = useTransition();
  useEffect(() => {
    if (cls.is_live_now || !cls.scheduled_at) return;
    const i = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(i);
  }, [cls.is_live_now, cls.scheduled_at]);


  const { state, msLeft } = deriveState(cls);
  void tick;

  const badge = {
    live: { bg: "bg-destructive/10 text-destructive border-destructive/30", label: "🔴 Live Now", pulse: true },
    waiting: { bg: "bg-orange/10 text-orange border-orange/30", label: "⏳ Waiting Room", pulse: false },
    scheduled: { bg: "bg-primary/10 text-primary border-primary/30", label: "📅 Scheduled", pulse: false },
    ended: { bg: "bg-muted text-muted-foreground border-border", label: "⏹ Ended", pulse: false },
    open: { bg: "bg-accent/10 text-accent border-accent/30", label: "✓ Open", pulse: false },
  }[state];

  const canJoin = state === "live" || state === "open";
  const inWaiting = state === "waiting";

  return (
    <>
    <div className={`rounded-xl border bg-background overflow-hidden transition ${
      state === "live" ? "border-destructive/40 shadow-[0_0_0_3px_hsl(var(--destructive)/0.08)]" : "border-border hover:border-primary/30"
    }`}>
      {cls.thumbnail_url && (
        <div className="relative aspect-video w-full overflow-hidden bg-muted">
          <img src={cls.thumbnail_url} alt={cls.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          {state === "live" && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-destructive px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-destructive-foreground shadow-lg">
              <span className="h-1.5 w-1.5 rounded-full bg-destructive-foreground animate-pulse" /> Live
            </span>
          )}
        </div>
      )}
      <div className="p-5">
      <div className="flex items-center justify-between mb-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${badge.bg}`}>
          {badge.pulse && <span className="h-1.5 w-1.5 rounded-full bg-destructive animate-pulse" />}
          {badge.label}
        </span>
        {cls.spots && <span className="text-xs text-muted-foreground">{cls.spots}</span>}
      </div>

      <h4 className="font-display text-base font-bold text-foreground">{cls.title}</h4>
      {cls.description && <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{cls.description}</p>}

      {/* Schedule + countdown */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {cls.scheduled_at ? (
          <span className="bg-secondary rounded-full px-2.5 py-1 inline-flex items-center gap-1.5">
            <Calendar size={11} />
            {new Date(cls.scheduled_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
          </span>
        ) : (
          <>
            {cls.schedule_date && <span className="bg-secondary rounded-full px-2.5 py-1">📅 {cls.schedule_date}</span>}
            {cls.schedule_time && <span className="bg-secondary rounded-full px-2.5 py-1">🕐 {cls.schedule_time}</span>}
          </>
        )}
        {(state === "scheduled" || state === "waiting") && msLeft > 0 && (
          <span className="bg-primary/10 text-primary rounded-full px-2.5 py-1 inline-flex items-center gap-1.5 font-bold">
            <Clock size={11} /> in {formatCountdown(msLeft)}
          </span>
        )}
      </div>

      {/* Prominent countdown for scheduled classes */}
      {state === "scheduled" && msLeft > 0 && (
        <div className="mt-4 rounded-xl border border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-primary/80">
            <Clock size={12} /> Starts in
          </div>
          <CountdownDigits msLeft={msLeft} />
        </div>
      )}

      {/* Waiting room banner */}
      {inWaiting && (
        <div className="mt-3 rounded-lg border border-orange/30 bg-orange/5 p-3 text-xs text-orange flex items-start gap-2">
          <Clock size={14} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Waiting for admin to start the broadcast</p>
            <p className="text-orange/80 mt-0.5">The Join button will activate the moment the class goes live.</p>
          </div>
        </div>
      )}


      <div className="mt-4 flex flex-wrap gap-2">
        {canJoin ? (
          <button
            onClick={() => startTransition(() => setJoined(true))}
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-full gradient-cta px-4 py-2 text-sm font-bold text-primary-foreground transition-transform hover:scale-105"
          >
            {isPending ? <Clock size={14} className="animate-spin" /> : <Radio size={14} />}
            {isPending ? "Opening..." : state === "live" ? "Join Live Now" : "Enter Room"}
          </button>
        ) : state === "ended" ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm font-bold text-muted-foreground">
            <CheckCircle2 size={14} /> Session Ended
          </span>
        ) : (
          <button
            disabled
            className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-bold text-muted-foreground cursor-not-allowed"
          >
            <Clock size={14} /> {inWaiting ? "Waiting for admin..." : "Not started yet"}
          </button>
        )}
        {cls.pdf_url && (
          <a
            href={cls.pdf_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-bold text-foreground hover:bg-secondary transition"
          >
            <FileText size={14} /> Material
          </a>
        )}
      </div>
      </div>
    </div>
    {joined && (
      <Suspense fallback={<LiveRoomFallback title={cls.title} onClose={() => setJoined(false)} />}>
        <LiveRoom liveClassId={cls.id} title={cls.title} onClose={() => setJoined(false)} />
      </Suspense>
    )}
    </>
  );
}

function LiveRoomFallback({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-background">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-3">
        <h2 className="truncate font-display text-base font-bold">{title}</h2>
        <button onClick={onClose} className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground" aria-label="Close">
          ✕
        </button>
      </div>
      <div className="flex flex-1 items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Clock size={16} className="animate-spin text-primary" /> Opening live class...
        </div>
      </div>
    </div>
  );
}
