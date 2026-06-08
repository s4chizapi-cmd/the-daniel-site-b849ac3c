import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, Crown, PlayCircle, Loader2 } from "lucide-react";

interface Props {
  userId: string;
}

const MyEnrolledCourses = ({ userId }: Props) => {
  const { data: enrollments, isLoading } = useQuery({
    queryKey: ["home_user_enrollments", userId],
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enrollments")
        .select("course_id, created_at, courses(id,title,description,image_url,duration,tag)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  if (isLoading) {
    return (
      <section className="py-20 px-6 sm:px-10">
        <div className="mx-auto max-w-7xl grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden animate-pulse">
              <div className="aspect-[3/2] w-full bg-muted" />
              <div className="p-6 space-y-3">
                <div className="h-5 w-3/4 bg-muted rounded" />
                <div className="h-3 w-full bg-muted rounded" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="relative py-20 px-6 sm:px-10 overflow-hidden mesh-bg">
      <div className="absolute top-0 left-0 w-[50%] h-full bg-primary/5 blur-[120px] rounded-full opacity-20 pointer-events-none -translate-x-1/2" />

      <div className="mx-auto max-w-7xl relative">
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-[1px] w-12 bg-primary/30" />
            <span className="text-[10px] font-bold tracking-[0.6em] uppercase text-primary inline-flex items-center gap-2">
              <Crown size={12} /> Your Membership
            </span>
            <div className="h-[1px] w-12 bg-primary/30" />
          </div>
          <h2 className="font-display text-5xl sm:text-7xl text-foreground leading-[1.1] tracking-tighter">
            My <span className="text-gradient italic font-bold">Courses</span>
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-base text-muted-foreground">
            Welcome back. Jump straight into the programs you've unlocked.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments?.map((e: any) => {
            const c = e.courses;
            if (!c) return null;
            return (
              <Link
                key={e.course_id}
                to="/dashboard"
                className="group relative text-left bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative aspect-[3/2] w-full overflow-hidden bg-muted">
                  {c.image_url ? (
                    <img src={c.image_url} alt={c.title} loading="lazy" className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/30 via-primary/10 to-transparent" />
                  )}
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold tracking-[0.2em] uppercase shadow-lg">
                    <Crown size={10} /> Unlocked
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {c.title}
                  </h3>
                  {c.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{c.description}</p>
                  )}
                  <div className="mt-4 inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase text-primary">
                    <PlayCircle size={14} /> Continue Learning <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-foreground text-background text-xs font-bold tracking-[0.3em] uppercase hover:opacity-90 transition-opacity"
          >
            Open Dashboard <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default MyEnrolledCourses;
