import { lazy, Suspense, useEffect, useMemo, useState, useTransition } from "react";
import { useNavigate, Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { BookOpen, LayoutDashboard, ClipboardList, MessageCircleQuestion, Layers, LogOut, Clock, CheckCircle, XCircle, ArrowLeft, Send, Video, Radio, Play, Settings, FileText, Loader2, Calendar, GraduationCap, CheckCircle2, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link as RouterLink } from "@tanstack/react-router";
import { completedCount, formatWatchTime, totalWatchSeconds } from "@/lib/learning-stats";

const VideoPlayer = lazy(() => import("@/components/VideoPlayer"));
const LiveJoinCard = lazy(() => import("@/components/LiveJoinCard"));

type Tab = "overview" | "content" | "assignment" | "qna";
type SubTab = "live" | "recorded" | "syllabus";

const UserDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [activeCourse, setActiveCourse] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [subTab, setSubTab] = useState<SubTab>("live");
  const [playerVideo, setPlayerVideo] = useState<any>(null);
  const [isSwitching, startTransition] = useTransition();

  useEffect(() => {
    let isMounted = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (event === "SIGNED_OUT") {
        setUser(null);
        navigate("/auth");
        return;
      }
      if (session?.user) {
        setUser(session.user);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!isMounted) return;
      if (!session?.user) {
        setAuthReady(true);
        navigate("/auth");
        return;
      }
      setUser(session.user);
      setAuthReady(true);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  const { data: enrollments } = useQuery({
    queryKey: ["user_enrollments", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("enrollments")
        .select("id,course_id,enrolled_at,courses(id,title,description,image_url,pdf_url)")
        .eq("user_id", user.id);
      return data || [];
    },
  });

  const { data: adminRoles } = useQuery({
    queryKey: ["dashboard_admin_role", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin");
      return data || [];
    },
  });

  useEffect(() => {
    setIsAdmin(!!adminRoles?.some((r: any) => r.role === "admin"));
  }, [adminRoles]);

  const enrolledCourseIds = useMemo(() => (enrollments || []).map((e: any) => e.course_id).sort(), [enrollments]);

  // Auto-select first course
  useEffect(() => {
    if (!activeCourse && enrolledCourseIds.length > 0) {
      setActiveCourse(enrolledCourseIds[0]);
    }
  }, [enrolledCourseIds, activeCourse]);

  const { data: liveClasses } = useQuery({
    queryKey: ["user_live_classes", user?.id, enrolledCourseIds],
    enabled: enrolledCourseIds.length > 0,
    queryFn: async () => {
      const { data } = await supabase
        .from("live_classes")
        .select("id,title,description,class_type,schedule_date,schedule_time,scheduled_at,spots,meeting_link,pdf_url,is_live_now,course_id,thumbnail_url")
        .in("course_id", enrolledCourseIds)
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const { data: recordedVideos } = useQuery({
    queryKey: ["user_recorded_videos", user?.id, enrolledCourseIds],
    enabled: enrolledCourseIds.length > 0 && (activeTab === "overview" || activeTab === "content"),
    queryFn: async () => {
      const { data } = await supabase
        .from("recorded_videos")
        .select("id,title,description,category,sort_order,is_preview,video_url,thumbnail_url,duration,notes,resource_label,resource_url,course_id")
        .in("course_id", enrolledCourseIds)
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const { data: requests } = useQuery({
    queryKey: ["user_requests", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("payment_requests")
        .select("id,status,amount,admin_note,created_at,courses(title,price)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const courseLive = useMemo(() => (liveClasses || []).filter((c: any) => c.course_id === activeCourse), [liveClasses, activeCourse]);
  const courseRecorded = useMemo(() => (recordedVideos || [])
    .filter((v: any) => v.course_id === activeCourse)
    .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0)), [recordedVideos, activeCourse]);
  const visibleVideoIds = useMemo(() => courseRecorded.map((v) => v.id).sort(), [courseRecorded]);
  const recordedByCategory = useMemo(() => courseRecorded.reduce((acc: Record<string, any[]>, v: any) => {
    const cat = (v.category || "General").trim() || "General";
    (acc[cat] ||= []).push(v);
    return acc;
  }, {}), [courseRecorded]);

  const { data: progress } = useQuery({
    queryKey: ["video_progress", user?.id, visibleVideoIds],
    enabled: !!user && (activeTab === "overview" || activeTab === "content") && visibleVideoIds.length > 0,
    queryFn: async () => {
      const { data } = await supabase
        .from("video_progress")
        .select("video_id, position_seconds, duration_seconds, completed")
        .eq("user_id", user.id)
        .in("video_id", visibleVideoIds);
      return data || [];
    },
  });
  const progressMap = useMemo(() => new Map((progress || []).map((p: any) => [p.video_id, p])), [progress]);

  const { data: allProgress } = useQuery({
    queryKey: ["user_progress_totals", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("video_progress")
        .select("video_id, position_seconds, duration_seconds, completed")
        .eq("user_id", user.id);
      return data || [];
    },
  });

  const timeSpentLabel = useMemo(() => formatWatchTime(totalWatchSeconds(allProgress)), [allProgress]);
  const completedLessons = useMemo(() => completedCount(allProgress), [allProgress]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const statusIcon = (status: string) => {
    if (status === "approved") return <CheckCircle size={16} className="text-accent" />;
    if (status === "rejected") return <XCircle size={16} className="text-destructive" />;
    return <Clock size={16} className="text-orange" />;
  };

  const statusColor = (status: string) => {
    if (status === "approved") return "bg-accent/10 text-accent";
    if (status === "rejected") return "bg-destructive/10 text-destructive";
    return "bg-orange/10 text-orange";
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <Loader2 size={16} className="animate-spin" /> Loading your dashboard...
        </div>
      </div>
    );
  }

  if (!user) return null;

  const currentEnrollment = enrollments?.find((e: any) => e.course_id === activeCourse);
  const currentCourse = currentEnrollment?.courses;
  const categoryNames = Object.keys(recordedByCategory);

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="border-b border-border glass sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft size={16} /> Home
            </Link>
            <h1 className="font-display text-xl font-black text-gradient">My Learning</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/community" className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:border-primary/50 hover:text-foreground transition-colors">
              <Users size={16} className="text-primary" /> <span className="hidden sm:inline">Community</span>
            </Link>
            {isAdmin && (
              <Link to="/admin/dashboard" className="hidden sm:flex items-center gap-2 rounded-full gradient-cta px-4 py-2 text-sm font-bold text-primary-foreground transition-transform hover:scale-105">
                <Settings size={16} /> Admin
              </Link>
            )}
            <span className="text-sm text-muted-foreground hidden md:block">{user.email}</span>
            <button onClick={handleLogout} className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary transition-colors">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Welcome */}
        <div className="mb-8">
          <p className="text-sm text-muted-foreground">Welcome back,</p>
          <h2 className="font-display text-3xl font-extrabold text-foreground">
            {user.user_metadata?.full_name || user.email?.split("@")[0]} 👋
          </h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-8">
          <StatCard icon={<GraduationCap size={20} />} label="Courses" value={enrollments?.length || 0} />
          <StatCard icon={<Clock size={20} />} label="Time Spent" value={timeSpentLabel} />
          <StatCard icon={<CheckCircle2 size={20} />} label="Completed" value={completedLessons} />
        </div>

        {enrollments && enrollments.length > 0 ? (
          <>
            {/* Course tabs */}
            <div className="mb-6">
              <h3 className="text-xs font-bold tracking-[0.3em] uppercase text-muted-foreground mb-3">My Courses</h3>
              <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                {enrollments.map((e: any) => (
                  <button
                    key={e.id}
                    onClick={() => startTransition(() => { setActiveCourse(e.course_id); setActiveTab("overview"); })}
                    className={`shrink-0 px-5 py-3 rounded-xl border text-sm font-bold transition ${
                      activeCourse === e.course_id
                        ? "bg-primary text-primary-foreground border-primary shadow-lg"
                        : "bg-card text-foreground border-border hover:border-primary/50"
                    }`}
                  >
                    {e.courses?.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Active course content */}
            {currentCourse && (
              <div className="rounded-2xl glass-card overflow-hidden mb-12">
                {/* Course header */}
                <div className="relative">
                  {currentCourse.image_url ? (
                    <div className="relative h-40 sm:h-56 w-full overflow-hidden">
                      <img src={currentCourse.image_url} alt={currentCourse.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                    </div>
                  ) : (
                    <div className="h-32 bg-gradient-to-br from-primary/30 via-primary/10 to-transparent" />
                  )}
                  <div className="p-6 sm:p-8">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle size={14} className="text-accent" />
                      <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-accent">Enrolled</span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground mb-2">{currentCourse.title}</h3>
                    {currentCourse.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 max-w-2xl">{currentCourse.description}</p>
                    )}
                    <p className="mt-3 text-xs text-muted-foreground inline-flex items-center gap-1.5">
                      <Calendar size={12} /> Enrolled {new Date(currentEnrollment.enrolled_at).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                </div>

                {/* Tabs */}
                <div className="border-t border-border flex">
                  {[
                    { id: "overview" as Tab, label: "Overview", icon: LayoutDashboard },
                    { id: "content" as Tab, label: "Course Content", icon: Layers },
                    { id: "assignment" as Tab, label: "Assignment", icon: ClipboardList },
                    { id: "qna" as Tab, label: "Q&A", icon: MessageCircleQuestion },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => startTransition(() => setActiveTab(t.id))}
                      className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 sm:py-4 px-1 text-sm font-bold border-b-2 transition ${
                        activeTab === t.id
                          ? "border-primary text-primary bg-primary/5"
                          : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                      }`}
                    >
                      <t.icon size={16} />
                      <span className="text-xs sm:text-sm">{t.label}</span>
                    </button>
                  ))}
                </div>

                {/* Tab content */}
                <div className="p-4 sm:p-6">
                  {isSwitching && (
                    <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">
                      Loading section...
                    </div>
                  )}
                  {activeTab === "overview" && (() => {
                    const total = courseRecorded.length;
                    const done = courseRecorded.filter((v: any) => progressMap.get(v.id)?.completed).length;
                    const pct = total ? Math.round((done / total) * 100) : 0;
                    return (
                      <div className="space-y-6">
                        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6">
                          <div className="flex items-end justify-between mb-3">
                            <div>
                              <p className="text-xs font-bold tracking-[0.3em] uppercase text-muted-foreground">Course Completed</p>
                              <p className="text-sm text-muted-foreground mt-1">{done} of {total} lesson{total === 1 ? "" : "s"} completed</p>
                            </div>
                            <span className="font-display text-5xl font-black text-primary">{pct}%</span>
                          </div>
                          <div className="h-3 rounded-full bg-secondary overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-primary to-accent transition-all" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                        <RouterLink to="/learn/$courseId" params={{ courseId: activeCourse as string }}
                          className="inline-flex items-center gap-2 rounded-full gradient-cta px-6 py-3 text-sm font-bold text-primary-foreground transition-transform hover:scale-105">
                          <Play size={14} fill="currentColor" /> Continue Learning
                        </RouterLink>
                      </div>
                    );
                  })()}

                  {activeTab === "assignment" && (
                    <EmptyState icon={<ClipboardList size={36} />} text="No assignments yet. New assignments will show here." />
                  )}

                  {activeTab === "qna" && (
                    <EmptyState icon={<MessageCircleQuestion size={36} />} text="No questions yet. Q&A for this course will show here." />
                  )}

                  {activeTab === "content" && (
                    <div className="mb-6 flex gap-2 overflow-x-auto">
                      {([
                        { id: "live" as SubTab, label: "Live Classes", icon: Radio, count: courseLive.length },
                        { id: "recorded" as SubTab, label: "Recorded", icon: Video, count: courseRecorded.length },
                        { id: "syllabus" as SubTab, label: "Syllabus", icon: FileText, count: currentCourse.pdf_url ? 1 : 0 },
                      ]).map((t) => (
                        <button key={t.id} onClick={() => startTransition(() => setSubTab(t.id))}
                          className={`shrink-0 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${subTab === t.id ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
                          <t.icon size={14} /> {t.label} <span className="opacity-60">({t.count})</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {activeTab === "content" && subTab === "live" && (
                    courseLive.length > 0 ? (
                      <div className="grid gap-4 sm:grid-cols-2">
                        {courseLive.map((cls: any) => (
                          <Suspense key={cls.id} fallback={null}>
                            <LiveJoinCard cls={cls} />
                          </Suspense>
                        ))}
                      </div>
                    ) : <EmptyState icon={<Radio size={36} />} text="No live classes scheduled yet." />
                  )}

                  {activeTab === "content" && subTab === "recorded" && (
                    courseRecorded.length > 0 ? (
                      <div className="space-y-8">
                        {(() => {
                          const total = courseRecorded.length;
                          const completed = courseRecorded.filter((v: any) => progressMap.get(v.id)?.completed).length;
                          const pct = total ? Math.round((completed / total) * 100) : 0;
                          return (
                            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                              <div className="flex items-center justify-between mb-2">
                                <div>
                                  <p className="font-display text-sm font-bold text-foreground">Course Progress</p>
                                  <p className="text-xs text-muted-foreground">{completed} of {total} lesson{total === 1 ? "" : "s"} completed</p>
                                </div>
                                <span className="font-display text-2xl font-black text-primary">{pct}%</span>
                              </div>
                              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-primary to-accent transition-all" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })()}
                        {categoryNames.map((cat) => (
                          <div key={cat}>
                            <div className="mb-3 flex items-center gap-3">
                              <h3 className="font-display text-lg font-bold text-foreground">{cat}</h3>
                              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                                {recordedByCategory[cat].length} video{recordedByCategory[cat].length === 1 ? "" : "s"}
                              </span>
                              <div className="flex-1 h-px bg-border" />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                              {recordedByCategory[cat].map((video: any) => {
                                const p: any = progressMap.get(video.id);
                                const pct = p && p.duration_seconds ? Math.min(100, (Number(p.position_seconds) / Number(p.duration_seconds)) * 100) : 0;
                                const watched = p?.completed;
                                return (
                                  <div key={video.id} className="group rounded-xl glass-card overflow-hidden hover:border-primary/40 transition">
                                    <button
                                      onClick={() => video.video_url && setPlayerVideo(video)}
                                      disabled={!video.video_url}
                                      className="block w-full text-left disabled:cursor-not-allowed"
                                    >
                                      {video.thumbnail_url ? (
                                        <div className="relative aspect-video overflow-hidden">
                                           <img src={video.thumbnail_url} alt={video.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                                          {video.duration && (
                                            <span className="absolute bottom-2 right-2 rounded-md bg-media/80 px-2 py-0.5 text-xs font-medium text-media-foreground">{video.duration}</span>
                                          )}
                                          {watched && (
                                            <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
                                              <CheckCircle2 size={10} /> Watched
                                            </span>
                                          )}
                                          {video.is_preview && (
                                            <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-orange px-2 py-0.5 text-[10px] font-bold text-media-foreground">
                                              FREE PREVIEW
                                            </span>
                                          )}
                                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-media/40 transition">
                                            <div className="h-14 w-14 rounded-full bg-background/95 flex items-center justify-center shadow-xl">
                                              <Play size={24} className="text-primary ml-0.5" fill="currentColor" />
                                            </div>
                                          </div>
                                          {pct > 0 && !watched && (
                                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-media/40">
                                              <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                                            </div>
                                          )}
                                        </div>
                                      ) : (
                                        <div className="aspect-video flex items-center justify-center bg-secondary">
                                          <Play size={36} className="text-muted-foreground" />
                                        </div>
                                      )}
                                    </button>
                                    <div className="p-4">
                                      <h4 className="font-display text-sm font-bold text-foreground line-clamp-2">{video.title}</h4>
                                      {video.description && <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{video.description}</p>}
                                      <div className="mt-3 flex flex-wrap items-center gap-2">
                                        {video.video_url ? (
                                          <button
                                            onClick={() => setPlayerVideo(video)}
                                            className="inline-flex items-center gap-2 rounded-full gradient-accent px-4 py-2 text-xs font-bold text-accent-foreground transition-transform hover:scale-105"
                                          >
                                            <Play size={12} fill="currentColor" /> {pct > 0 && !watched ? "Resume" : watched ? "Watch Again" : "Watch"}
                                          </button>
                                        ) : (
                                          <span className="text-xs text-muted-foreground">Video not available</span>
                                        )}
                                        {video.resource_url && (
                                          <a
                                            href={video.resource_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2 text-xs font-bold text-foreground hover:bg-secondary transition"
                                          >
                                            📎 {video.resource_label || "Resource"}
                                          </a>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : <EmptyState icon={<Video size={36} />} text="No recorded videos uploaded yet." />
                  )}


                  {activeTab === "content" && subTab === "syllabus" && (
                    currentCourse.pdf_url ? (
                      <div className="rounded-xl glass-card p-6 flex flex-col sm:flex-row items-center gap-4">
                        <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <FileText size={28} className="text-primary" />
                        </div>
                        <div className="flex-1 text-center sm:text-left">
                          <h4 className="font-display text-lg font-bold text-foreground">Course Syllabus</h4>
                          <p className="text-sm text-muted-foreground">Complete syllabus and study material for {currentCourse.title}</p>
                        </div>
                        <a href={currentCourse.pdf_url} target="_blank" rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full gradient-cta px-6 py-3 text-sm font-bold text-primary-foreground transition-transform hover:scale-105">
                          <FileText size={14} /> Download PDF
                        </a>
                      </div>
                    ) : <EmptyState icon={<FileText size={36} />} text="No syllabus uploaded for this course." />
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl glass-card py-16 text-center mb-12">
            <BookOpen size={48} className="mx-auto text-muted-foreground mb-4" />
            <h3 className="font-display text-lg font-bold text-foreground mb-2">No courses yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Browse our catalog and enroll in your first course.</p>
            <Link to="/" className="inline-flex items-center gap-2 rounded-full gradient-cta px-6 py-3 text-sm font-bold text-primary-foreground">
              Browse Courses →
            </Link>
          </div>
        )}

        {/* Payment Requests */}
        <h2 className="font-display text-2xl font-extrabold text-foreground mb-6 flex items-center gap-2">
          <Send size={24} className="text-orange" /> Payment Requests
        </h2>
        {requests && requests.length > 0 ? (
          <div className="space-y-3">
            {requests.map((req: any) => (
              <div key={req.id} className="rounded-2xl glass-card p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1 min-w-0">
                  <h4 className="font-display font-bold text-foreground">{req.courses?.title}</h4>
                  <p className="text-sm text-muted-foreground mt-0.5">Amount: {req.amount || req.courses?.price}</p>
                  {req.admin_note && <p className="text-sm text-primary mt-1">Admin: {req.admin_note}</p>}
                  <p className="text-xs text-muted-foreground mt-1">{new Date(req.created_at).toLocaleDateString("en-IN")}</p>
                </div>
                <div className="flex items-center gap-2">
                  {statusIcon(req.status)}
                  <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusColor(req.status)}`}>
                    {req.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl glass-card py-12 text-center">
            <p className="text-muted-foreground">No payment requests yet.</p>
          </div>
        )}
      </div>

      {playerVideo && (
        <Suspense fallback={null}>
          <VideoPlayer
            open={!!playerVideo}
            onClose={() => setPlayerVideo(null)}
            video={playerVideo}
            userId={user?.id || null}
          />
        </Suspense>
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) => (
  <div className="rounded-2xl glass-card p-4 sm:p-5">
    <div className="flex min-w-0 flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
      <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="min-w-0 w-full">
        <p className="text-[10px] font-bold tracking-normal uppercase text-muted-foreground break-words">{label}</p>
        <p className="font-display text-2xl font-extrabold text-foreground">{value}</p>
      </div>
    </div>
  </div>
);

const EmptyState = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <div className="py-12 text-center">
    <div className="mx-auto text-muted-foreground mb-3 flex justify-center">{icon}</div>
    <p className="text-sm text-muted-foreground">{text}</p>
  </div>
);

export default UserDashboard;
