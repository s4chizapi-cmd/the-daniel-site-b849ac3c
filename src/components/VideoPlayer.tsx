import { useEffect, useRef, useState, useCallback } from "react";
import { X, Play, Pause, Maximize, Minimize, Volume2, VolumeX, RotateCcw, Gauge, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

interface Props {
  open: boolean;
  onClose: () => void;
  video: { id: string; title: string; video_url: string; description?: string | null } | null;
  userId: string | null;
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export default function VideoPlayer({ open, onClose, video, userId }: Props) {
  const queryClient = useQueryClient();
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const [driveEmbed, setDriveEmbed] = useState<string | null>(null);
  const [ytEmbed, setYtEmbed] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [showSpeed, setShowSpeed] = useState(false);
  const [fs, setFs] = useState(false);
  const [loading, setLoading] = useState(true);
  const [resumeAt, setResumeAt] = useState<number | null>(null);
  const [showResume, setShowResume] = useState(false);
  const saveTimer = useRef<NodeJS.Timeout | null>(null);
  const lastUiUpdateRef = useRef(0);

  // Load resume position
  useEffect(() => {
    if (!open || !video || !userId || /(?:drive\.google\.com|youtube\.com|youtu\.be)/.test(video.video_url)) return;
    setLoading(true);
    setShowResume(false);
    setResumeAt(null);
    supabase
      .from("video_progress")
      .select("position_seconds, duration_seconds, completed")
      .eq("user_id", userId)
      .eq("video_id", video.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data && !data.completed && Number(data.position_seconds) > 5) {
          setResumeAt(Number(data.position_seconds));
          setShowResume(true);
        }
      });
  }, [open, video, userId]);

  useEffect(() => {
    if (!open || !video?.video_url) return;
    let cancelled = false;
    setResolvedUrl(null);
    setDriveEmbed(null);
    setYtEmbed(null);
    const url = video.video_url.trim();

    // Detect YouTube — embed via privacy-enhanced domain, hide branding
    const ytMatch =
      url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch) {
      const vid = ytMatch[1];
      const params = new URLSearchParams({
        rel: "0",
        modestbranding: "1",
        iv_load_policy: "3",
        controls: "1",
        fs: "1",
        playsinline: "1",
      });
      if (typeof window !== "undefined") {
        params.set("origin", window.location.origin);
      }
      setYtEmbed(`https://www.youtube.com/embed/${vid}?${params.toString()}`);

      setLoading(false);
      return;
    }

    // Detect Google Drive links and convert to embeddable preview URL
    const driveMatch =
      url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
      url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/) ||
      url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (url.includes("drive.google.com") && driveMatch) {
      setDriveEmbed(`https://drive.google.com/file/d/${driveMatch[1]}/preview`);
      setLoading(false);
      return;
    }

    if (url.startsWith("storage:videos/")) {
      const path = url.replace("storage:videos/", "");
      supabase.storage.from("videos").createSignedUrl(path, 60 * 60).then(({ data }) => {
        if (!cancelled) setResolvedUrl(data?.signedUrl || null);
      });
    } else {
      setResolvedUrl(url);
    }
    return () => { cancelled = true; };
  }, [open, video]);

  // Save progress
  const saveProgress = useCallback(async (pos: number, dur: number, done = false) => {
    if (!userId || !video) return;
    if (!Number.isFinite(pos) || !Number.isFinite(dur) || dur <= 0) return;
    const { error } = await supabase.from("video_progress").upsert(
      { user_id: userId, video_id: video.id, position_seconds: pos, duration_seconds: dur, completed: done, updated_at: new Date().toISOString() },
      { onConflict: "user_id,video_id" }
    );
    if (!error) void queryClient.invalidateQueries({ queryKey: ["video_progress", userId], refetchType: "none" });
  }, [userId, video, queryClient]);

  useEffect(() => {
    if (!open || driveEmbed || ytEmbed) return;
    saveTimer.current = setInterval(() => {
      const v = videoRef.current;
      if (v && !v.paused && v.currentTime > 0) saveProgress(v.currentTime, v.duration || 0);
    }, 30_000);
    const flush = () => {
      const v = videoRef.current;
      if (document.visibilityState === "hidden" && v && v.currentTime > 0) void saveProgress(v.currentTime, v.duration || 0);
    };
    document.addEventListener("visibilitychange", flush);
    return () => {
      if (saveTimer.current) clearInterval(saveTimer.current);
      document.removeEventListener("visibilitychange", flush);
    };
  }, [open, saveProgress, driveEmbed, ytEmbed]);

  // Lock body scroll
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Save on close
  const handleClose = () => {
    const v = videoRef.current;
    if (v && v.currentTime > 0) void saveProgress(v.currentTime, v.duration || 0, v.duration ? v.currentTime / v.duration > 0.95 : false);
    onClose();
  };

  // Fullscreen
  const toggleFs = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };
  useEffect(() => {
    const handler = () => setFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  // Keyboard
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      const v = videoRef.current;
      if (!v) return;
      if (e.key === " " || e.key === "k") { e.preventDefault(); v.paused ? v.play() : v.pause(); }
      else if (e.key === "ArrowRight") v.currentTime += 10;
      else if (e.key === "ArrowLeft") v.currentTime -= 10;
      else if (e.key === "f") toggleFs();
      else if (e.key === "m") setMuted((m) => !m);
      else if (e.key === "Escape" && !document.fullscreenElement) handleClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.paused ? v.play() : v.pause();
  };

  const seek = (val: number) => {
    const v = videoRef.current;
    if (v) v.currentTime = val;
  };

  const fmt = (s: number) => {
    if (!isFinite(s)) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60).toString().padStart(2, "0");
    const h = Math.floor(m / 60);
    return h > 0 ? `${h}:${(m % 60).toString().padStart(2, "0")}:${sec}` : `${m}:${sec}`;
  };

  const setSpeedVal = (s: number) => {
    setSpeed(s);
    if (videoRef.current) videoRef.current.playbackRate = s;
    setShowSpeed(false);
  };

  const handleResume = () => {
    if (videoRef.current && resumeAt) {
      videoRef.current.currentTime = resumeAt;
      videoRef.current.play();
    }
    setShowResume(false);
  };

  const handleStartOver = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
    }
    setShowResume(false);
  };

  if (!open || !video) return null;

  return (
    <div
      data-protect
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm p-0 sm:p-6 animate-in fade-in duration-200"
    >
      <button
        onClick={handleClose}
        className="absolute top-3 right-3 z-30 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition"
        aria-label="Close"
      >
        <X size={20} />
      </button>

      <div ref={containerRef} className="relative w-full sm:max-w-6xl bg-black sm:rounded-2xl overflow-hidden shadow-2xl group">
        {ytEmbed ? (
          <div className="relative w-full aspect-video bg-black" onContextMenu={(e) => e.preventDefault()}>
            <iframe
              src={ytEmbed}
              className="absolute inset-0 w-full h-full"
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              title={video.title}
              referrerPolicy="strict-origin-when-cross-origin"
            />
            {/* Shield: hides top-right "watch later / share" chrome & bottom-right YouTube logo — click-through disabled here so link never opens */}
            <div className="pointer-events-auto absolute top-0 right-0 h-10 sm:h-12 w-28 sm:w-40 bg-black" aria-hidden />
            <div className="pointer-events-auto absolute bottom-0 right-0 h-8 sm:h-10 w-20 sm:w-28 bg-transparent" aria-hidden onClick={(e) => e.preventDefault()} />
            <div className="pointer-events-auto absolute top-0 left-0 h-8 sm:h-10 w-full" aria-hidden onClick={(e) => e.preventDefault()} />
          </div>
        ) : driveEmbed ? (
          <div
            className="relative w-full bg-black mx-auto aspect-video max-h-[85vh]"
            style={{ maxWidth: "min(100%, calc(85vh * 16 / 9))" }}
            onContextMenu={(e) => e.preventDefault()}
          >
            <iframe
              src={driveEmbed}
              className="absolute inset-0 w-full h-full"
              allow="autoplay; encrypted-media; fullscreen"
              allowFullScreen
              title={video.title}
              referrerPolicy="no-referrer"
            />
            {/* Shield: covers Drive's "Open in new window / Pop-out" button in the top-right so users cannot extract the source URL */}
            <div className="absolute top-0 right-0 h-10 sm:h-14 w-12 sm:w-16 bg-black z-10" aria-hidden onClick={(e) => e.preventDefault()} />
            {/* Extra shield for the top-left menu (three-dots) that reveals share/download */}
            <div className="absolute top-0 left-0 h-10 sm:h-14 w-12 sm:w-16 bg-black z-10" aria-hidden onClick={(e) => e.preventDefault()} />
          </div>
        ) : (
          <video
            ref={videoRef}
            src={resolvedUrl || undefined}
            className="w-full aspect-video bg-black"
            controlsList="nodownload noremoteplayback noplaybackrate"
            disablePictureInPicture
            disableRemotePlayback
            onContextMenu={(e) => e.preventDefault()}
            onLoadedMetadata={(e) => { setDuration(e.currentTarget.duration); setLoading(false); }}
            onTimeUpdate={(e) => {
              const now = performance.now();
              if (now - lastUiUpdateRef.current > 500) {
                lastUiUpdateRef.current = now;
                setCurrent(e.currentTarget.currentTime);
              }
            }}
            onPlay={() => setPlaying(true)}
            onPause={(e) => {
              setPlaying(false);
              const v = e.currentTarget;
              if (v.currentTime > 0) void saveProgress(v.currentTime, v.duration || 0, v.ended);
            }}
            onEnded={() => { const v = videoRef.current; if (v) saveProgress(v.duration, v.duration, true); }}
            onClick={togglePlay}
            onVolumeChange={(e) => { setMuted(e.currentTarget.muted); setVolume(e.currentTarget.volume); }}
            playsInline
          />
        )}

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Loader2 size={42} className="animate-spin text-white" />
          </div>
        )}

        {/* Resume overlay */}
        {showResume && !loading && !driveEmbed && !ytEmbed && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-10">
            <div className="bg-card rounded-2xl p-6 max-w-sm mx-4 text-center border border-border">
              <RotateCcw size={32} className="mx-auto text-primary mb-3" />
              <h3 className="font-display text-lg font-bold text-foreground mb-1">Resume watching?</h3>
              <p className="text-sm text-muted-foreground mb-4">You left off at {fmt(resumeAt || 0)}</p>
              <div className="flex gap-2">
                <button onClick={handleStartOver} className="flex-1 rounded-full border border-border px-4 py-2 text-sm font-bold text-foreground hover:bg-secondary transition">
                  Start over
                </button>
                <button onClick={handleResume} className="flex-1 rounded-full gradient-cta px-4 py-2 text-sm font-bold text-primary-foreground">
                  Resume
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Controls (hidden for Drive embeds — Drive has its own player) */}
        {!driveEmbed && !ytEmbed && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 sm:p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ opacity: playing ? undefined : 1 }}>
          {/* Progress */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-white/90 tabular-nums w-12 text-right">{fmt(current)}</span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={current}
              onChange={(e) => seek(Number(e.target.value))}
              className="flex-1 h-1 accent-primary cursor-pointer"
            />
            <span className="text-xs text-white/90 tabular-nums w-12">{fmt(duration)}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 sm:gap-2">
              <button onClick={togglePlay} className="text-white p-1.5 rounded-full hover:bg-white/10 transition">
                {playing ? <Pause size={20} fill="white" /> : <Play size={20} fill="white" />}
              </button>
              <button onClick={() => seek(Math.max(0, current - 10))} className="text-white p-1.5 rounded-full hover:bg-white/10 transition text-xs font-bold">
                -10s
              </button>
              <button onClick={() => seek(Math.min(duration, current + 10))} className="text-white p-1.5 rounded-full hover:bg-white/10 transition text-xs font-bold">
                +10s
              </button>
              <button onClick={() => { if (videoRef.current) { videoRef.current.muted = !muted; } }} className="text-white p-1.5 rounded-full hover:bg-white/10 transition">
                {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input
                type="range"
                min={0} max={1} step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => { if (videoRef.current) { videoRef.current.volume = Number(e.target.value); videoRef.current.muted = false; } }}
                className="w-16 sm:w-20 h-1 accent-primary hidden sm:block"
              />
            </div>

            <div className="flex items-center gap-1 sm:gap-2 relative">
              <div className="relative">
                <button onClick={() => setShowSpeed((s) => !s)} className="text-white text-xs font-bold px-2.5 py-1.5 rounded-full hover:bg-white/10 transition flex items-center gap-1">
                  <Gauge size={14} /> {speed}x
                </button>
                {showSpeed && (
                  <div className="absolute bottom-full right-0 mb-2 bg-card border border-border rounded-xl p-1 shadow-xl min-w-[80px]">
                    {SPEEDS.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSpeedVal(s)}
                        className={`w-full text-left px-3 py-1.5 text-xs rounded-lg transition ${
                          speed === s ? "bg-primary text-primary-foreground font-bold" : "text-foreground hover:bg-secondary"
                        }`}
                      >
                        {s}x {s === 1 && "(Normal)"}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={toggleFs} className="text-white p-1.5 rounded-full hover:bg-white/10 transition">
                {fs ? <Minimize size={18} /> : <Maximize size={18} />}
              </button>
            </div>
          </div>
        </div>
        )}
      </div>

      {!fs && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center px-4">
          <h3 className="text-white font-display font-bold text-sm sm:text-base truncate max-w-md">{video.title}</h3>
        </div>
      )}
    </div>
  );
}
