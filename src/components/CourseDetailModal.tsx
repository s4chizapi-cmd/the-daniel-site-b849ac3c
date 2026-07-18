import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, Clock, Tag, ArrowRight, FileText, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect } from "react";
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
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  onEnroll: (course: Course) => void;
  isUnlocked?: boolean;
}

const CourseDetailModal = ({ course, isOpen, onClose, onEnroll, isUnlocked = false }: Props) => {
  const navigate = useNavigate();
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!course) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="relative w-full max-w-4xl my-8 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 h-10 w-10 rounded-full bg-background/80 backdrop-blur border border-border flex items-center justify-center text-foreground hover:bg-background transition"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <div className="overflow-y-auto">
              {/* Hero image */}
              {course.image_url ? (
                <div className="relative h-56 sm:h-72 w-full bg-muted overflow-hidden">
                  <img src={course.image_url} alt={course.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                  {course.tag && (
                    <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold tracking-[0.2em] uppercase shadow-lg">
                      <Sparkles size={10} /> {course.tag}
                    </span>
                  )}
                </div>
              ) : (
                <div className="relative h-32 w-full bg-gradient-to-br from-primary/20 via-primary/5 to-transparent">
                  {course.tag && (
                    <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold tracking-[0.2em] uppercase shadow-lg">
                      <Sparkles size={10} /> {course.tag}
                    </span>
                  )}
                </div>
              )}

              <div className="p-6 sm:p-10">
                {/* Title + meta */}
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight mb-3">
                  {course.title}
                </h2>
                <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-muted-foreground">
                  {course.duration && (
                    <span className="inline-flex items-center gap-1.5"><Clock size={14} /> {course.duration}</span>
                  )}
                  {course.tag && (
                    <span className="inline-flex items-center gap-1.5"><Tag size={14} /> {course.tag}</span>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-primary"><ShieldCheck size={14} /> Lifetime access</span>
                </div>

                {/* Description */}
                {course.description && (
                  <p className="text-[15px] leading-relaxed text-foreground/80 mb-8 whitespace-pre-wrap">
                    {course.description}
                  </p>
                )}

                {/* Features */}
                {course.features && course.features.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-[11px] font-bold tracking-[0.3em] uppercase text-muted-foreground mb-4">
                      What's Inside
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {course.features.map((f, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border">
                          <CheckCircle2 size={18} className="text-primary mt-0.5 shrink-0" />
                          <span className="text-sm text-foreground/90 font-medium">{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* PDF preview link */}
                {course.pdf_url && (
                  <a
                    href={course.pdf_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline mb-8"
                  >
                    <FileText size={16} /> View Course Syllabus (PDF)
                  </a>
                )}
              </div>
            </div>

            {/* Sticky footer with price + CTA */}
            <div className="border-t border-border bg-card p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-baseline gap-3">
                {!isUnlocked && (
                  <>
                    <span className="font-display text-3xl sm:text-4xl font-bold text-foreground">{course.price}</span>
                    {course.original_price && (
                      <span className="text-lg text-muted-foreground line-through">{course.original_price}</span>
                    )}
                  </>
                )}
                {isUnlocked && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-500">
                    <CheckCircle2 size={12} /> Enrolled
                  </span>
                )}
              </div>
              {isUnlocked ? (
                <button
                  onClick={() => navigate("/dashboard")}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-emerald-500 text-white text-sm font-bold tracking-wider uppercase shadow-lg hover:scale-[1.02] active:scale-95 transition"
                >
                  Open Dashboard <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  onClick={() => onEnroll(course)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-primary text-primary-foreground text-sm font-bold tracking-wider uppercase shadow-lg hover:scale-[1.02] active:scale-95 transition"
                >
                  Enroll Now <ArrowRight size={16} />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CourseDetailModal;
