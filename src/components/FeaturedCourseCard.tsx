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
import { Button } from "@/components/ui/button";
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
    { icon: Bot, label: "Create AI Influencer" },
    { icon: Pencil, label: "AI Photos & Videos" },
    { icon: Smartphone, label: "Instagram Growth" },
    { icon: Zap, label: "Brand Deals" },
    { icon: Globe2, label: "Fanvue & Subscriptions" },
    { icon: Flame, label: "PDF + Prompt Pack" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative mb-16 group"
    >
      <div className="relative rounded-lg overflow-hidden glass-card">
        {/* THUMBNAIL */}
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-muted">
          {course.image_url ? (
            <img
              src={course.image_url}
              alt={course.title}
              className="absolute inset-0 w-full h-full object-cover"
              loading="eager"
              decoding="async"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-secondary to-transparent" />
          )}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-card via-card/60 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-card/70 to-transparent pointer-events-none" />

          {isUnlocked && (
            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/50 border border-border text-foreground text-[10px] font-bold tracking-[0.25em] uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-75 animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
                </span>
                Unlocked
              </span>
            </div>
          )}

          <div className="absolute top-4 right-4">
            <Sparkles size={18} className="text-primary animate-pulse" />
          </div>
        </div>

        {/* CONTENT */}
        <div className="relative p-5 sm:p-8 md:p-12">
          {/* Title */}
          <h3 className="font-display text-[28px] sm:text-5xl md:text-6xl font-light text-foreground leading-[1.02] tracking-normal mb-6 sm:mb-10">
            {course.title.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="italic font-normal text-primary">
              {course.title.split(" ").slice(-1)}
            </span>
          </h3>

          {/* What's Inside */}
          <div className="mb-7 sm:mb-12">
            <div className="flex items-center gap-3 mb-4 sm:mb-5">
              <span className="h-px w-6 bg-gradient-to-r from-primary/60 to-transparent" />
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.35em] text-primary font-medium">
                The Curriculum
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {features.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="px-3 sm:px-4 py-2.5 sm:py-3 rounded-full bg-gradient-to-b from-card to-secondary/50 border border-border text-muted-foreground text-[11px] sm:text-[13px] font-light tracking-wide flex items-center gap-2 hover:border-primary/40 hover:text-primary transition-all duration-500"
                >
                  <Icon size={13} className="text-primary shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Countdown */}
          {!live && (
            <div className="mb-7 sm:mb-12">
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <span className="h-px w-6 bg-gradient-to-r from-primary/60 to-transparent" />
                <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.35em] text-primary font-medium">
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
                    className="relative flex flex-col items-center justify-center py-4 sm:py-6 rounded-xl sm:rounded-2xl bg-gradient-to-b from-secondary/50 to-transparent border border-border overflow-hidden"
                  >
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                    <span className="font-display text-2xl sm:text-4xl font-light text-foreground tabular-nums tracking-tight">
                      {String(t.v).padStart(2, "0")}
                    </span>
                    <span className="mt-1 sm:mt-2 text-[8px] sm:text-[9px] uppercase tracking-[0.25em] text-muted-foreground font-medium">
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
              <div key={f} className="flex items-center gap-2 text-[11px] sm:text-[13px] text-muted-foreground">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full border border-green/30 flex items-center justify-center bg-green/10">
                  <CheckCircle2 size={10} className="text-green" />
                </div>
                {f}
              </div>
            ))}
          </div>

          {/* Footer: price + CTAs */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-5 sm:gap-6 pt-6 sm:pt-10 border-t border-border">
            {!isUnlocked && (
              <div className="flex items-baseline gap-3 sm:gap-5">
                <span className="font-display text-3xl sm:text-5xl text-foreground tracking-tight">{course.price}</span>
                {course.original_price && (
                  <div className="flex flex-col items-start gap-0.5">
                    <span className="text-sm sm:text-base text-muted-foreground line-through decoration-1">
                      {course.original_price}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-bold text-green tracking-wider uppercase">
                      Save 50%
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto ml-auto">
              {isUnlocked ? (
                <Button size="lg"
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="flex-1 sm:flex-none group/btn relative px-6 sm:px-12 py-3.5 sm:py-4 bg-primary rounded-xl sm:rounded-2xl overflow-hidden transition-all hover:scale-[1.03] active:scale-95 shadow-card"
                >
                  <div className="absolute inset-0 bg-primary-foreground opacity-0 group-hover/btn:opacity-20 transition-opacity" />
                  <span className="relative flex items-center justify-center gap-2 text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] text-primary-foreground whitespace-nowrap">
                    Open Dashboard
                    <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
                  </span>
                </Button>
              ) : isLoggedIn ? (
                <Button size="lg"
                  type="button"
                  onClick={() => onEnroll(course)}
                  className="flex-1 sm:flex-none group/btn relative px-6 sm:px-12 py-3.5 sm:py-4 bg-primary rounded-xl sm:rounded-2xl overflow-hidden transition-all hover:scale-[1.03] active:scale-95 shadow-card"
                >
                  <div className="absolute inset-0 bg-primary-foreground opacity-0 group-hover/btn:opacity-20 transition-opacity" />
                  <span className="relative flex items-center justify-center gap-2 text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] text-primary-foreground whitespace-nowrap">
                    Enroll Now
                    <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
                  </span>
                </Button>
              ) : (
                <Button size="lg"
                  type="button"
                  onClick={() => navigate("/auth")}
                  className="flex-1 sm:flex-none group/btn relative px-6 sm:px-10 py-3.5 sm:py-4 bg-primary rounded-xl sm:rounded-2xl overflow-hidden transition-all hover:scale-[1.03] active:scale-95 shadow-card"
                >
                  <span className="relative flex items-center justify-center gap-2 text-[11px] sm:text-xs font-black uppercase tracking-[0.18em] text-primary-foreground whitespace-nowrap">
                    <Lock size={14} /> Login to Buy
                  </span>
                </Button>
              )}
              {!isUnlocked && (
                <Button size="lg"
                  onClick={() => onOpen(course)}
                  className="px-5 sm:px-10 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-secondary/50 border border-border text-muted-foreground text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] hover:bg-secondary/50 hover:text-primary hover:border-border transition-all"
                >
                  View Syllabus
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FeaturedCourseCard;
