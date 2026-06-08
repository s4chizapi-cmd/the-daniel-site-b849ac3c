import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Zap,
  Globe2,
  Bot,
  Flame,
  Lock,
  CheckCircle2,
  Clock,
} from "lucide-react";

interface Course {
  id: string;
  title: string;
  description: string | null;
  price: string;
  original_price: string | null;
  tag: string | null;
  duration: string | null;
  features: string[] | null;
  image_url: string | null;
  pdf_url: string | null;
}

interface Props {
  course: Course;
  onOpen: (c: Course) => void;
  onEnroll: (c: Course) => void;
}

// Launch date: 20 June 2026, 12:00 IST
const LAUNCH_DATE = new Date("2026-06-20T12:00:00+05:30").getTime();

function useCountdown(target: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return { days, hours, minutes, seconds, live: diff === 0 };
}

const FeaturedCourseCard = ({ course, onOpen, onEnroll }: Props) => {
  const { days, hours, minutes, seconds, live } = useCountdown(LAUNCH_DATE);

  const highlights = [
    { icon: Bot, label: "Inside Editor", sub: "IG + TikTok UI clone" },
    { icon: Globe2, label: "Any Country", sub: "Traffic source switch" },
    { icon: Zap, label: "Heavy Botting", sub: "Views • Likes • Engagement" },
    { icon: Flame, label: "Viral Hooks", sub: "Clipping framework" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative mb-16 group"
    >
      {/* Outer glow */}
      <div className="absolute -inset-px rounded-[28px] bg-gradient-to-br from-primary/60 via-fuchsia-500/30 to-amber-400/40 opacity-70 blur-2xl group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

      {/* Main card */}
      <div className="relative rounded-[26px] overflow-hidden border border-white/10 bg-[#070707]/95 backdrop-blur-xl">
        {/* Animated grid backdrop */}
        <div
          className="absolute inset-0 opacity-[0.08] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div className="absolute -top-32 -right-32 w-[480px] h-[480px] bg-primary/30 blur-[140px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-[480px] h-[480px] bg-fuchsia-500/20 blur-[140px] rounded-full pointer-events-none" />

        <div className="relative grid lg:grid-cols-[1.1fr_1fr] gap-0">
          {/* LEFT — content */}
          <div className="p-8 sm:p-10 lg:p-12 flex flex-col">
            {/* Status pill */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-primary to-fuchsia-500 text-white text-[10px] font-bold tracking-[0.25em] uppercase shadow-[0_0_30px_rgba(168,85,247,0.45)]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-white opacity-75 animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                </span>
                {live ? "Cohort Live Now" : "New Cohort • 20 June"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold tracking-[0.25em] uppercase text-white/80">
                <Lock size={10} /> Limited Seats
              </span>
              {course.duration && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold tracking-[0.25em] uppercase text-white/70">
                  <Clock size={10} /> {course.duration}
                </span>
              )}
            </div>

            <h3 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[0.95] tracking-tighter mb-4">
              {course.title.split(" ").slice(0, -1).join(" ")}{" "}
              <span className="italic bg-gradient-to-r from-primary via-fuchsia-400 to-amber-300 bg-clip-text text-transparent">
                {course.title.split(" ").slice(-1)}
              </span>
            </h3>

            <p className="text-[15px] leading-relaxed text-white/70 mb-7 max-w-xl line-clamp-4">
              The most advanced Hook Clipping program in India. Inside editor with real IG &amp; TikTok UI,
              country-switch traffic source, and a heavy-grade botting suite that prints real-looking
              engagement. Viral hook framework + multi-platform distribution.
            </p>

            {/* Highlight chips */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              {highlights.map(({ icon: Icon, label, sub }) => (
                <div
                  key={label}
                  className="group/chip relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] p-3.5 hover:border-primary/40 hover:bg-white/[0.06] transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-primary/30 to-fuchsia-500/20 border border-white/10 flex items-center justify-center shrink-0">
                      <Icon size={16} className="text-primary" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12px] font-bold text-white truncate">{label}</div>
                      <div className="text-[10px] text-white/50 tracking-wide truncate">{sub}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Countdown */}
            {!live && (
              <div className="mb-8">
                <div className="text-[10px] font-bold tracking-[0.4em] uppercase text-white/40 mb-3">
                  Doors close in
                </div>
                <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-md">
                  {[
                    { v: days, l: "Days" },
                    { v: hours, l: "Hrs" },
                    { v: minutes, l: "Min" },
                    { v: seconds, l: "Sec" },
                  ].map((t) => (
                    <div
                      key={t.l}
                      className="relative rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.01] backdrop-blur p-3 text-center"
                    >
                      <div className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                        {String(t.v).padStart(2, "0")}
                      </div>
                      <div className="text-[9px] tracking-[0.25em] uppercase text-white/40 mt-0.5">
                        {t.l}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price + CTAs */}
            <div className="mt-auto flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-4xl sm:text-5xl font-bold text-white">
                  {course.price}
                </span>
                {course.original_price && (
                  <span className="text-lg text-white/40 line-through">{course.original_price}</span>
                )}
                {course.original_price && (
                  <span className="inline-flex px-2 py-1 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold tracking-wider uppercase">
                    50% Off
                  </span>
                )}
              </div>

              <div className="flex flex-1 gap-3">
                <button
                  onClick={() => onEnroll(course)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-4 rounded-xl bg-gradient-to-r from-primary via-fuchsia-500 to-primary bg-[length:200%_100%] hover:bg-[position:100%_0] text-white text-xs font-bold tracking-[0.25em] uppercase shadow-[0_10px_40px_-10px_rgba(168,85,247,0.6)] hover:scale-[1.02] active:scale-95 transition-all duration-500"
                >
                  Reserve Seat <ArrowRight size={14} />
                </button>
                <button
                  onClick={() => onOpen(course)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-4 rounded-xl border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] text-white text-xs font-bold tracking-[0.25em] uppercase transition"
                >
                  Details
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT — visual stack */}
          <div className="relative min-h-[360px] lg:min-h-0 border-t lg:border-t-0 lg:border-l border-white/10 overflow-hidden">
            {course.image_url ? (
              <img
                src={course.image_url}
                alt={course.title}
                className="absolute inset-0 w-full h-full object-cover opacity-60"
                loading="lazy"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-fuchsia-500/10 to-transparent" />
            )}
            <div className="absolute inset-0 bg-gradient-to-br from-[#070707]/30 via-[#070707]/50 to-[#070707]/95" />

            {/* Floating "Inside Editor" mock */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-8 right-8 left-8 lg:left-auto lg:w-[78%] rounded-2xl border border-white/15 bg-[#0a0a0a]/90 backdrop-blur-xl shadow-2xl overflow-hidden"
            >
              <div className="flex items-center gap-1.5 px-3 py-2 border-b border-white/10 bg-white/[0.03]">
                <div className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                <span className="ml-2 text-[10px] text-white/50 tracking-wider uppercase font-bold">
                  Inside Editor
                </span>
                <span className="ml-auto text-[9px] text-primary tracking-[0.2em] uppercase font-bold">
                  ● LIVE
                </span>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Globe2 size={12} className="text-primary" />
                  <span className="text-[11px] text-white/70">Traffic Source:</span>
                  <span className="text-[11px] text-white font-bold">🇺🇸 United States</span>
                  <span className="ml-auto text-[9px] text-emerald-400">switched ✓</span>
                </div>
                <div className="space-y-1.5">
                  {[
                    { l: "Views", v: "428,193", c: "text-fuchsia-300" },
                    { l: "Likes", v: "61,204", c: "text-primary" },
                    { l: "Saves", v: "8,917", c: "text-amber-300" },
                  ].map((r, i) => (
                    <motion.div
                      key={r.l}
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 1.2, delay: 0.3 + i * 0.2, ease: "easeOut" }}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.04] border border-white/5"
                    >
                      <span className="text-[10px] text-white/50 uppercase tracking-wider">{r.l}</span>
                      <span className={`text-[12px] font-bold tabular-nums ${r.c}`}>{r.v}</span>
                    </motion.div>
                  ))}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Bot size={11} className="text-emerald-400" />
                  <span className="text-[10px] text-white/60">Botting engine</span>
                  <span className="ml-auto text-[10px] text-emerald-400 font-bold">ACTIVE</span>
                </div>
              </div>
            </motion.div>

            {/* Bottom feature ticks */}
            <div className="absolute bottom-6 left-6 right-6 space-y-2">
              {[
                "Real IG / TikTok UI clone",
                "Undetectable botting method",
                "Lifetime updates",
              ].map((f) => (
                <div
                  key={f}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 backdrop-blur"
                >
                  <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                  <span className="text-[11px] text-white/85 font-medium">{f}</span>
                </div>
              ))}
            </div>

            {/* Sparkle accent */}
            <div className="absolute top-4 left-4">
              <Sparkles size={18} className="text-primary animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FeaturedCourseCard;
