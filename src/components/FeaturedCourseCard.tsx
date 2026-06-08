import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Zap,
  Globe2,
  Bot,
  Flame,
  CheckCircle2,
  Pencil,
  Smartphone,
} from "lucide-react";
import RazorpayButton from "./RazorpayButton";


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
  isUnlocked?: boolean;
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

const FeaturedCourseCard = ({ course, onOpen, onEnroll, isUnlocked = false }: Props) => {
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
      <div className="relative rounded-[2rem] overflow-hidden border border-white/10 bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] shadow-2xl">
        {/* Ambient glows */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 bg-purple-600/15 blur-[100px] rounded-full" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 bg-pink-600/15 blur-[100px] rounded-full" />

        {/* THUMBNAIL */}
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
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0a0a0a]/70 to-transparent pointer-events-none" />

          <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur text-white text-[10px] font-bold tracking-[0.25em] uppercase">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-fuchsia-400 opacity-75 animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-fuchsia-300" />
              </span>
              {isUnlocked ? "Unlocked" : live ? "Live Now" : "20 June Launch"}
            </span>
          </div>

          <div className="absolute top-4 right-4">
            <Sparkles size={18} className="text-fuchsia-300/80 animate-pulse" />
          </div>
        </div>

        {/* CONTENT */}
        <div className="relative p-5 sm:p-8 md:p-12">
          {/* Title */}
          <h3 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold text-white leading-[1.05] tracking-tight mb-5 sm:mb-8">
            {course.title.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="italic bg-gradient-to-r from-pink-400 via-purple-400 to-orange-300 bg-clip-text text-transparent">
              {course.title.split(" ").slice(-1)}
            </span>
          </h3>

          {/* What's Inside */}
          <div className="mb-6 sm:mb-10">
            <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.3em] text-white/40 font-semibold mb-3 sm:mb-4">
              What's Inside
            </p>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {features.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/5 border border-white/10 text-white/80 text-[11px] sm:text-xs font-medium flex items-center gap-1.5 sm:gap-2 hover:bg-white/10 transition-colors"
                >
                  <Icon size={12} className="opacity-60 sm:hidden" />
                  <Icon size={14} className="opacity-60 hidden sm:block" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Countdown */}
          {!live && (
            <div className="mb-6 sm:mb-10">
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.3em] text-white/40 font-semibold mb-3 sm:mb-6">
                Launches In
              </p>
              <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-sm">
                {[
                  { v: days, l: "Days" },
                  { v: hours, l: "Hrs" },
                  { v: minutes, l: "Min" },
                  { v: seconds, l: "Sec" },
                ].map((t) => (
                  <div
                    key={t.l}
                    className="flex flex-col items-center p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/[0.06]"
                  >
                    <span className="font-mono text-lg sm:text-2xl font-light text-white mb-0.5 sm:mb-1 tabular-nums">
                      {String(t.v).padStart(2, "0")}
                    </span>
                    <span className="text-[7px] sm:text-[8px] uppercase tracking-widest text-white/30 font-bold">
                      {t.l}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Perks */}
          <div className="flex flex-wrap gap-x-4 sm:gap-x-8 gap-y-2 sm:gap-y-3 mb-6 sm:mb-12">
            {["Lifetime access", "Private community", "Step-by-step method"].map((f) => (
              <div key={f} className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-white/60">
                <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border border-emerald-500/50 flex items-center justify-center">
                  <CheckCircle2 size={9} className="text-emerald-400" />
                </div>
                {f}
              </div>
            ))}
          </div>

          {/* Footer: price + CTAs */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 pt-5 sm:pt-8 border-t border-white/5">
            <div className="flex items-baseline gap-3 sm:gap-4">
              <span className="font-display text-2xl sm:text-4xl text-white">{course.price}</span>
              {course.original_price && (
                <div className="flex flex-col">
                  <span className="text-xs sm:text-sm text-white/30 line-through decoration-1">
                    {course.original_price}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-emerald-400 tracking-wider">
                    50% OFF
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
              {isUnlocked ? (
                <button
                  onClick={() => onOpen(course)}
                  className="flex-1 sm:flex-none group/btn relative px-5 sm:px-10 py-3 sm:py-4 bg-gradient-to-r from-[#fefeff] to-[#fec7ff] rounded-xl sm:rounded-2xl overflow-hidden transition-transform hover:scale-[1.02] active:scale-95"
                >
                  <div className="absolute inset-0 bg-white opacity-0 group-hover/btn:opacity-20 transition-opacity" />
                  <div className="absolute -inset-1 bg-gradient-to-r from-purple-500/50 to-pink-500/50 blur opacity-30 group-hover/btn:opacity-60 transition-opacity" />
                  <span className="relative flex items-center justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-black whitespace-nowrap">
                    Purchased
                    <ArrowRight size={13} className="transition-transform group-hover/btn:translate-x-1" />
                  </span>
                </button>
              ) : (
                <RazorpayButton buttonId="pl_Sz6DUe7Z9sQlCZ" className="razorpay-embed" />
              )}
              <button
                onClick={() => onOpen(course)}
                className="px-4 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/10 text-white/80 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] hover:bg-white/10 hover:text-white transition-all"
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
