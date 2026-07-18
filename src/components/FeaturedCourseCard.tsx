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
  Lock,
} from "lucide-react";
import { useNavigate } from "@/lib/router-compat";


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
  isLoggedIn?: boolean;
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

const FeaturedCourseCard = ({ course, onOpen, onEnroll, isUnlocked = false, isLoggedIn = false }: Props) => {
  const navigate = useNavigate();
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

          {isUnlocked && (
            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-white text-[10px] font-bold tracking-[0.25em] uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-fuchsia-400 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-fuchsia-300" />
                </span>
                Unlocked
              </span>
            </div>
          )}

          <div className="absolute top-4 right-4">
            <Sparkles size={18} className="text-fuchsia-300/80 animate-pulse" />
          </div>
        </div>

        {/* CONTENT */}
        <div className="relative p-5 sm:p-8 md:p-12">
          {/* Title */}
          <h3 className="font-display text-[28px] sm:text-5xl md:text-6xl font-light text-white leading-[1.02] tracking-[-0.02em] mb-6 sm:mb-10">
            {course.title.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="italic font-normal bg-gradient-to-r from-[#f5e6c8] via-[#e8c789] to-[#c9a14a] bg-clip-text text-transparent">
              {course.title.split(" ").slice(-1)}
            </span>
          </h3>

          {/* What's Inside */}
          <div className="mb-7 sm:mb-12">
            <div className="flex items-center gap-3 mb-4 sm:mb-5">
              <span className="h-px w-6 bg-gradient-to-r from-[#c9a14a]/60 to-transparent" />
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.35em] text-[#c9a14a]/80 font-medium">
                The Curriculum
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {features.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="px-3 sm:px-4 py-2.5 sm:py-3 rounded-full bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/[0.08] text-white/85 text-[11px] sm:text-[13px] font-light tracking-wide flex items-center gap-2 hover:border-[#c9a14a]/40 hover:text-white transition-all duration-500"
                >
                  <Icon size={13} className="text-[#c9a14a]/80 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Countdown */}
          {!live && (
            <div className="mb-7 sm:mb-12">
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <span className="h-px w-6 bg-gradient-to-r from-[#c9a14a]/60 to-transparent" />
                <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.35em] text-[#c9a14a]/80 font-medium">
                  Doors Open In
                </p>
              </div>
              <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-md">
                {[
                  { v: days, l: "Days" },
                  { v: hours, l: "Hours" },
                  { v: minutes, l: "Minutes" },
                  { v: seconds, l: "Seconds" },
                ].map((t) => (
                  <div
                    key={t.l}
                    className="relative flex flex-col items-center justify-center py-4 sm:py-6 rounded-xl sm:rounded-2xl bg-gradient-to-b from-white/[0.04] to-transparent border border-white/[0.07] overflow-hidden"
                  >
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c9a14a]/30 to-transparent" />
                    <span className="font-display text-2xl sm:text-4xl font-light text-white tabular-nums tracking-tight">
                      {String(t.v).padStart(2, "0")}
                    </span>
                    <span className="mt-1 sm:mt-2 text-[8px] sm:text-[9px] uppercase tracking-[0.25em] text-white/40 font-medium">
                      {t.l}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          )}

          {/* Perks */}
          <div className="flex flex-wrap gap-x-6 sm:gap-x-10 gap-y-3 mb-8 sm:mb-14">
            {[
              "Lifetime Access — No recurring fees",
              "Private Community — Network with creators",
              "Step-by-Step Method — Zero guesswork",
            ].map((f) => (
              <div key={f} className="flex items-center gap-2 text-[11px] sm:text-[13px] text-white/50">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full border border-emerald-500/40 flex items-center justify-center bg-emerald-500/10">
                  <CheckCircle2 size={10} className="text-emerald-400" />
                </div>
                {f}
              </div>
            ))}
          </div>

          {/* Footer: price + CTAs */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-5 sm:gap-6 pt-6 sm:pt-10 border-t border-white/[0.06]">
            {!isUnlocked && (
              <div className="flex items-baseline gap-3 sm:gap-5">
                <span className="font-display text-3xl sm:text-5xl text-white tracking-tight">{course.price}</span>
                {course.original_price && (
                  <div className="flex flex-col items-start gap-0.5">
                    <span className="text-sm sm:text-base text-white/25 line-through decoration-1">
                      {course.original_price}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-bold text-emerald-400 tracking-wider uppercase">
                      Save 50%
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto ml-auto">
              {isUnlocked ? (
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="flex-1 sm:flex-none group/btn relative px-6 sm:px-12 py-3.5 sm:py-4 bg-gradient-to-r from-[#fefeff] to-[#fec7ff] rounded-xl sm:rounded-2xl overflow-hidden transition-all hover:scale-[1.03] active:scale-95 shadow-[0_0_40px_-10px_rgba(254,199,255,0.3)]"
                >
                  <div className="absolute inset-0 bg-white opacity-0 group-hover/btn:opacity-20 transition-opacity" />
                  <span className="relative flex items-center justify-center gap-2 text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] text-black whitespace-nowrap">
                    Open Dashboard
                    <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
                  </span>
                </button>
              ) : isLoggedIn ? (
                <button
                  type="button"
                  onClick={() => onEnroll(course)}
                  className="flex-1 sm:flex-none group/btn relative px-6 sm:px-12 py-3.5 sm:py-4 bg-gradient-to-r from-[#fefeff] to-[#fec7ff] rounded-xl sm:rounded-2xl overflow-hidden transition-all hover:scale-[1.03] active:scale-95 shadow-[0_0_40px_-10px_rgba(254,199,255,0.3)]"
                >
                  <div className="absolute inset-0 bg-white opacity-0 group-hover/btn:opacity-20 transition-opacity" />
                  <span className="relative flex items-center justify-center gap-2 text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] text-black whitespace-nowrap">
                    Enroll Now
                    <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate("/auth")}
                  className="flex-1 sm:flex-none group/btn relative px-6 sm:px-10 py-3.5 sm:py-4 bg-gradient-to-r from-[#fefeff] to-[#fec7ff] rounded-xl sm:rounded-2xl overflow-hidden transition-all hover:scale-[1.03] active:scale-95 shadow-[0_0_40px_-10px_rgba(254,199,255,0.3)]"
                >
                  <span className="relative flex items-center justify-center gap-2 text-[11px] sm:text-xs font-black uppercase tracking-[0.18em] text-black whitespace-nowrap">
                    <Lock size={14} /> Login to Buy
                  </span>
                </button>
              )}
              {!isUnlocked && (
                <button
                  onClick={() => onOpen(course)}
                  className="px-5 sm:px-10 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/[0.08] text-white/70 text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] hover:bg-white/[0.07] hover:text-white hover:border-white/20 transition-all"
                >
                  View Syllabus
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FeaturedCourseCard;
