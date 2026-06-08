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
  Pencil,
  Smartphone,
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

const LAUNCH_DATE = new Date("2026-06-20T12:00:00+05:30").getTime();

function useCountdown(target: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
    live: diff === 0,
  };
}

const FeaturedCourseCard = ({ course, onOpen, onEnroll }: Props) => {
  const { days, hours, minutes, seconds, live } = useCountdown(LAUNCH_DATE);

  const features = [
    { icon: Pencil, label: "Inside Editor" },
    { icon: Smartphone, label: "IG + TikTok UI" },
    { icon: Bot, label: "Botting Software" },
    { icon: Globe2, label: "Country Switch" },
    { icon: Zap, label: "Real Engagement" },
    { icon: Flame, label: "Viral Hooks" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative mb-16 group"
    >
      <div className="absolute -inset-px rounded-[28px] bg-gradient-to-br from-primary/50 via-fuchsia-500/25 to-amber-400/30 opacity-60 blur-2xl group-hover:opacity-90 transition-opacity duration-700 pointer-events-none" />

      <div className="relative rounded-[26px] overflow-hidden border border-white/10 bg-[#070707]/95 backdrop-blur-xl">
        {/* THUMBNAIL — clear, full, hero */}
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-black">
          {course.image_url ? (
            <img
              src={course.image_url}
              alt={course.title}
              className="absolute inset-0 w-full h-full object-cover"
              loading="eager"
              decoding="async"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-fuchsia-500/20 to-transparent" />
          )}
          {/* Subtle bottom fade so badges stay readable, but image stays clear */}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#070707] via-[#070707]/60 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#070707]/70 to-transparent pointer-events-none" />

          {/* Top-left status pill */}
          <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-primary to-fuchsia-500 text-white text-[10px] font-bold tracking-[0.25em] uppercase shadow-[0_0_30px_rgba(168,85,247,0.45)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-white opacity-75 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              {live ? "Live Now" : "20 June Launch"}
            </span>
          </div>

          {/* Top-right sparkle */}
          <div className="absolute top-4 right-4">
            <Sparkles size={18} className="text-primary animate-pulse" />
          </div>
        </div>

        {/* CONTENT */}
        <div className="relative p-6 sm:p-8 lg:p-10">
          {/* Meta pills */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold tracking-[0.2em] uppercase text-white/75">
              <Lock size={10} /> Limited Seats
            </span>
            {course.duration && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold tracking-[0.2em] uppercase text-white/65">
                <Clock size={10} /> {course.duration}
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1] tracking-tighter mb-4">
            {course.title.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="italic bg-gradient-to-r from-primary via-fuchsia-400 to-amber-300 bg-clip-text text-transparent">
              {course.title.split(" ").slice(-1)}
            </span>
          </h3>

          <p className="text-[14px] sm:text-[15px] leading-relaxed text-white/65 mb-6 max-w-2xl line-clamp-3">
            Inside Editor with real IG &amp; TikTok UI, country-switch traffic source, and a heavy
            botting suite. Viral hook framework + multi-platform distribution.
          </p>

          {/* Features — compact chip row */}
          <div className="mb-7">
            <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-white/40 mb-3">
              What's Inside
            </div>
            <div className="flex flex-wrap gap-2">
              {features.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-semibold text-white/85 hover:border-primary/40 hover:bg-white/[0.07] transition"
                >
                  <Icon size={12} className="text-primary" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Countdown */}
          {!live && (
            <div className="mb-7">
              <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-white/40 mb-3">
                Launches In
              </div>
              <div className="grid grid-cols-4 gap-2 max-w-md">
                {[
                  { v: days, l: "Days" },
                  { v: hours, l: "Hrs" },
                  { v: minutes, l: "Min" },
                  { v: seconds, l: "Sec" },
                ].map((t) => (
                  <div
                    key={t.l}
                    className="relative rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.01] backdrop-blur py-2.5 text-center"
                  >
                    <div className="font-display text-2xl font-bold text-white tabular-nums leading-none">
                      {String(t.v).padStart(2, "0")}
                    </div>
                    <div className="text-[9px] tracking-[0.25em] uppercase text-white/40 mt-1">
                      {t.l}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick guarantees */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-6 text-[11px] text-white/60">
            {["Lifetime access", "Private community", "Step-by-step method"].map((f) => (
              <span key={f} className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={12} className="text-emerald-400" />
                {f}
              </span>
            ))}
          </div>

          {/* Price + CTAs */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl sm:text-4xl font-bold text-white">
                {course.price}
              </span>
              {course.original_price && (
                <>
                  <span className="text-base text-white/40 line-through">
                    {course.original_price}
                  </span>
                  <span className="inline-flex px-2 py-1 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold tracking-wider uppercase">
                    50% Off
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-1 gap-3">
              <button
                onClick={() => onEnroll(course)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 rounded-xl bg-gradient-to-r from-primary via-fuchsia-500 to-primary bg-[length:200%_100%] hover:bg-[position:100%_0] text-white text-xs font-bold tracking-[0.25em] uppercase shadow-[0_10px_40px_-10px_rgba(168,85,247,0.6)] hover:scale-[1.02] active:scale-95 transition-all duration-500"
              >
                Reserve Seat <ArrowRight size={14} />
              </button>
              <button
                onClick={() => onOpen(course)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] text-white text-xs font-bold tracking-[0.25em] uppercase transition"
              >
                Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FeaturedCourseCard;
