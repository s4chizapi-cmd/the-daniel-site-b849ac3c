import { lazy, Suspense, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import { useNavigate } from "@/lib/router-compat";
import FeaturedCourseCard from "./FeaturedCourseCard";

const loadCourseDetailModal = () => import("./CourseDetailModal");
const loadPaymentModal = () => import("./PaymentModal");

const CourseDetailModal = lazy(loadCourseDetailModal);
const PaymentModal = lazy(loadPaymentModal);

const FEATURED_COURSE_ID = "00000000-0000-0000-0000-000000000001";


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

interface CoursesProps {
  userId?: string | null;
  enrolledCourseIds?: string[];
}

const Courses = ({ userId = null, enrolledCourseIds = [] }: CoursesProps) => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Course | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);

  useEffect(() => {
    const preloadModals = () => {
      void loadCourseDetailModal();
      void loadPaymentModal();
    };
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const id = idleWindow.requestIdleCallback
      ? idleWindow.requestIdleCallback(preloadModals, { timeout: 2200 })
      : globalThis.setTimeout(preloadModals, 1200);
    return () => {
      if (idleWindow.cancelIdleCallback) idleWindow.cancelIdleCallback(id as number);
      else globalThis.clearTimeout(id);
    };
  }, []);

  const { data: courses, isLoading } = useQuery({
    queryKey: ["public_courses"],
    staleTime: 5 * 60_000,
    gcTime: 20 * 60_000,
    refetchOnMount: false,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("id,title,description,price,original_price,tag,duration,features,image_url,pdf_url")
        .eq("is_active", true)
        .order("created_at", { ascending: true })
        .limit(24);
      if (error) throw error;
      return (data || []) as Course[];
    },
  });

  const openDetail = (c: Course) => {
    setSelected(c);
    setDetailOpen(true);
  };

  const handleEnroll = (c: Course) => {
    if (enrolledCourseIds.includes(c.id)) return;
    setSelected(c);
    setDetailOpen(false);
    setTimeout(() => setPayOpen(true), 150);
  };

  const isUnlocked = (courseId: string) => enrolledCourseIds.includes(courseId);

  return (
    <section id="courses" className="relative py-20 px-6 sm:px-10 overflow-hidden mesh-bg">
      <div className="absolute top-0 right-0 w-[50%] h-full bg-primary/5 blur-[120px] rounded-full opacity-20 pointer-events-none translate-x-1/2" />

      <div className="mx-auto max-w-7xl relative">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-[1px] w-12 bg-primary/30" />
            <span className="text-[10px] font-bold tracking-[0.6em] uppercase text-primary">Premium Programs</span>
            <div className="h-[1px] w-12 bg-primary/30" />
          </div>
          <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl text-foreground leading-[1.1] tracking-tighter">
            Premium <span className="text-gradient italic font-bold">Courses</span>
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-base text-muted-foreground">
            Tap any course to see the full breakdown, syllabus and what you'll learn.
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden animate-pulse">
                <div className="aspect-[3/2] w-full bg-muted" />
                <div className="p-6 space-y-3">
                  <div className="h-5 w-3/4 bg-muted rounded" />
                  <div className="h-3 w-full bg-muted rounded" />
                  <div className="h-3 w-2/3 bg-muted rounded" />
                  <div className="pt-4 border-t border-border flex justify-between">
                    <div className="h-6 w-20 bg-muted rounded" />
                    <div className="h-4 w-12 bg-muted rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : !courses || courses.length === 0 ? (
          <p className="text-center text-muted-foreground py-20">No courses available yet. Check back soon.</p>
        ) : (
          <>
            {(() => {
              const featured = courses.find((c) => c.id === FEATURED_COURSE_ID);
              const rest = courses.filter((c) => c.id !== FEATURED_COURSE_ID);
              return (
                <>
                  {featured && (
                    <FeaturedCourseCard
                      course={featured}
                      onOpen={openDetail}
                      onEnroll={handleEnroll}
                      isUnlocked={isUnlocked(featured.id)}
                      isLoggedIn={!!userId}
                    />
                  )}
                  {rest.length > 0 && (
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                      {rest.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => isUnlocked(c.id) ? navigate("/dashboard") : openDetail(c)}
                          className="group relative text-left bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                        >
                          <div className="relative aspect-[3/2] w-full overflow-hidden bg-muted">
                            {c.image_url ? (
                              <img
                                src={c.image_url}
                                alt={c.title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-primary/30 via-primary/10 to-transparent" />
                            )}
                            {c.tag && (
                              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold tracking-[0.2em] uppercase shadow-lg">
                                <Sparkles size={10} /> {c.tag}
                              </span>
                            )}
                            {isUnlocked(c.id) && (
                              <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold tracking-[0.2em] uppercase shadow-lg">
                                Unlocked
                              </span>
                            )}
                          </div>
                          <div className="p-6">
                            <h3 className="font-display text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                              {c.title}
                            </h3>
                            {c.description && (
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{c.description}</p>
                            )}
                            <div className="flex items-center justify-between pt-4 border-t border-border">
                              {!isUnlocked(c.id) && (
                                <div className="flex items-baseline gap-2">
                                  <span className="font-display text-2xl font-bold text-foreground">{c.price}</span>
                                  {c.original_price && (
                                    <span className="text-sm text-muted-foreground line-through">{c.original_price}</span>
                                  )}
                                </div>
                              )}
                              {isUnlocked(c.id) && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-[10px] font-bold tracking-[0.2em] uppercase">
                                  Unlocked
                                </span>
                              )}
                              {c.duration && (
                                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                  <Clock size={12} /> {c.duration}
                                </span>
                              )}
                            </div>
                            <div className="mt-4 inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase text-primary">
                              {isUnlocked(c.id) ? "Open Dashboard" : "View Details"} <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              );
            })()}
          </>
        )}

      </div>

      <Suspense fallback={null}>
        {detailOpen && selected && (
          <CourseDetailModal
            course={selected}
            isOpen={detailOpen}
            onClose={() => setDetailOpen(false)}
            onEnroll={handleEnroll}
            isUnlocked={isUnlocked(selected.id)}
          />
        )}
        {payOpen && selected && (
          <PaymentModal
            isOpen={payOpen}
            onClose={() => setPayOpen(false)}
            course={{ id: selected.id, title: selected.title, price: selected.price }}
          />
        )}
      </Suspense>
    </section>
  );
};

export default Courses;
