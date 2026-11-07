import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  ArrowLeft, Play, CheckCircle2, Circle, ChevronDown, LayoutDashboard, StickyNote, ClipboardList,
  FolderOpen, MessageCircleQuestion, ArrowRight, Trash2, Send, Loader2, Radio, Video, Award, LifeBuoy, BookOpen,
} from "lucide-react";

const VideoPlayer = lazy(() => import("@/components/VideoPlayer"));

type Tab = "overview" | "notes" | "assignments" | "resources" | "qna";

export default function LearnCourse() {
  const { courseId } = useParams({ from: "/learn/$courseId" });
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [user, setUser] = useState<any>(null);
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [playing, setPlaying] = useState<any>(null);
  const [openMods, setOpenMods] = useState<Record<string, boolean>>({});

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) navigate({ to: "/auth" });
      else setUser(data.user);
    });
  }, [navigate]);

  const { data: course } = useQuery({
    queryKey: ["learn_course", user?.id, courseId],
    enabled: !!user,
    queryFn: async () => {
      const { data: enr } = await supabase.from("enrollments").select("id").eq("user_id", user.id).eq("course_id", courseId).maybeSingle();
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin");
      const { data } = await supabase.from("courses").select("id,title,description,image_url,pdf_url").eq("id", courseId).maybeSingle();
      return { ...data, allowed: !!enr || !!roles?.length };
    },
  });

  const { data: lessons = [] } = useQuery({
    queryKey: ["learn_lessons", user?.id, courseId],
    enabled: !!course?.allowed,
    queryFn: async () => {
      const { data } = await supabase.from("recorded_videos")
        .select("id,title,description,category,sort_order,video_url,thumbnail_url,duration,notes,resource_label,resource_url,module_id,lesson_type,reading_content")
        .eq("course_id", courseId).eq("is_active", true).order("sort_order");
      return data || [];
    },
  });

  const { data: live = [] } = useQuery({
    queryKey: ["learn_live", user?.id, courseId],
    enabled: !!course?.allowed,
    queryFn: async () => {
      const { data } = await supabase.from("live_classes").select("id,title,scheduled_at,schedule_date,schedule_time,is_live_now,thumbnail_url")
        .eq("course_id", courseId).eq("is_active", true).order("scheduled_at", { ascending: false });
      return data || [];
    },
  });

  const lessonIds = useMemo(() => lessons.map((l: any) => l.id), [lessons]);
  const { data: progress = [] } = useQuery({
    queryKey: ["video_progress", user?.id, [...lessonIds].sort()],
    enabled: !!user && lessonIds.length > 0,
    queryFn: async () => {
      const { data } = await supabase.from("video_progress").select("video_id,completed").eq("user_id", user.id).in("video_id", lessonIds);
      return data || [];
    },
  });
  const doneSet = useMemo(() => new Set(progress.filter((p: any) => p.completed).map((p: any) => p.video_id)), [progress]);

  const { data: assignments = [] } = useQuery({
    queryKey: ["learn_assignments", user?.id, courseId],
    enabled: !!course?.allowed,
    queryFn: async () => {
      const { data } = await supabase.from("assignments").select("id,title,instructions,due_date").eq("course_id", courseId).eq("is_active", true).order("created_at");
      return data || [];
    },
  });

  const { data: courseModules = [] } = useQuery({
    queryKey: ["learn_modules", user?.id, courseId],
    enabled: !!course?.allowed,
    queryFn: async () => (await supabase.from("course_modules").select("id,title,sort_order").eq("course_id", courseId).order("sort_order")).data || [],
  });

  const modules = useMemo(() => {
    const m: { name: string; items: any[] }[] = courseModules.map((cm: any) => ({
      name: cm.title, items: lessons.filter((l: any) => l.module_id === cm.id),
    }));
    lessons.filter((l: any) => !l.module_id || !courseModules.some((cm: any) => cm.id === l.module_id)).forEach((l: any) => {
      const name = (l.category || "General").trim() || "General";
      let g = m.find((x) => x.name === name);
      if (!g) m.push((g = { name, items: [] }));
      g.items.push(l);
    });
    return m;
  }, [lessons, courseModules]);
  const ordered = useMemo(() => modules.flatMap((m) => m.items), [modules]);

  useEffect(() => {
    if (!lessonId && ordered.length) {
      const next = ordered.find((l) => !doneSet.has(l.id)) || ordered[0];
      setLessonId(next.id);
      const mod = modules.find((m) => m.items.includes(next));
      if (mod) setOpenMods({ [mod.name]: true });
    }
  }, [ordered, lessonId, doneSet, modules]);

  const lesson = ordered.find((l) => l.id === lessonId) || null;
  const idx = lesson ? ordered.indexOf(lesson) : -1;
  const nextLesson = idx >= 0 ? ordered[idx + 1] : null;
  const total = ordered.length;
  const done = ordered.filter((l) => doneSet.has(l.id)).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const markComplete = async () => {
    if (!lesson || !user) return;
    await supabase.from("video_progress").upsert(
      { user_id: user.id, video_id: lesson.id, completed: !doneSet.has(lesson.id), updated_at: new Date().toISOString() },
      { onConflict: "user_id,video_id" },
    );
    qc.invalidateQueries({ queryKey: ["video_progress", user.id] });
    qc.invalidateQueries({ queryKey: ["user_progress_totals", user.id] });
  };

  if (!user || !course) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  }
  if (!course.allowed) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-muted-foreground">You are not enrolled in this course.</p>
        <Link to="/dashboard" className="rounded-full gradient-cta px-6 py-3 text-sm font-bold text-primary-foreground">Back to Dashboard</Link>
      </div>
    );
  }

  const card = "rounded-2xl border border-white/10 bg-white/[0.03]";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-background/95">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-4 py-3">
          <Link to="/dashboard" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1 className="truncate font-display text-base font-bold sm:text-lg">{course.title}</h1>
          <span className="text-xs font-bold text-primary">{pct}%</span>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1500px] gap-5 px-4 py-5 lg:grid-cols-[300px_1fr_300px]">
        {/* Modules sidebar */}
        <aside className={`${card} order-2 h-fit p-4 lg:order-1 lg:sticky lg:top-20`}>
          <p className="font-display font-bold">{course.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{done} / {total} complete · {pct}%</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-4 space-y-2">
            {modules.length === 0 && <p className="text-sm text-muted-foreground">No lessons yet.</p>}
            {modules.map((m, mi) => {
              const md = m.items.filter((l) => doneSet.has(l.id)).length;
              const open = !!openMods[m.name];
              return (
                <div key={m.name} className="rounded-xl border border-white/5">
                  <button onClick={() => setOpenMods((s) => ({ ...s, [m.name]: !open }))}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-semibold">
                    <span className="truncate">Module {mi + 1}: {m.name}</span>
                    <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">{md}/{m.items.length}
                      <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} /></span>
                  </button>
                  {open && (
                    <ul className="pb-2">
                      {m.items.length === 0 && (
                        <li className="px-3 py-2 text-xs text-muted-foreground">No lessons in this module yet.</li>
                      )}
                      {m.items.map((l, li) => (
                        <li key={l.id}>
                          <button onClick={() => { setLessonId(l.id); setTab("overview"); }}
                            className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs transition ${l.id === lessonId ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                            {doneSet.has(l.id) ? <CheckCircle2 size={14} className="shrink-0 text-primary" /> : l.lesson_type === "reading" ? <BookOpen size={14} className="shrink-0" /> : <Circle size={14} className="shrink-0" />}
                            <span className="flex-1 truncate">{li + 1}. {l.title}</span>
                            {l.duration && <span className="shrink-0">{l.duration}</span>}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Main */}
        <section className="order-1 min-w-0 space-y-5 lg:order-2">
          <div className={`${card} overflow-hidden`}>
            {lesson?.lesson_type === "reading" ? (
              <article className="max-h-[70vh] overflow-y-auto border-b border-white/10 p-5 sm:p-8">
                <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary"><BookOpen size={14} /> Reading</p>
                <h2 className="font-display text-2xl font-bold sm:text-3xl">{lesson.title}</h2>
                <div className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-muted-foreground">{lesson.reading_content}</div>
              </article>
            ) : (
            <button onClick={() => lesson?.video_url && setPlaying(lesson)} disabled={!lesson?.video_url}
              className="group relative block aspect-video w-full bg-secondary" aria-label="Play lesson">
              {(lesson?.thumbnail_url || course.image_url) && (
                <img src={lesson?.thumbnail_url || course.image_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
              <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full gradient-cta text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
                <Play size={26} fill="currentColor" />
              </span>
              <span className="absolute bottom-3 left-4 right-4 text-left font-display text-lg font-bold">{lesson?.title || "Select a lesson"}</span>
            </button>
            )}

            <div className="flex overflow-x-auto border-b border-white/10">
              {([
                ["overview", "Overview", LayoutDashboard], ["notes", "Notes", StickyNote], ["assignments", "Assignments", ClipboardList],
                ["resources", "Resources", FolderOpen], ["qna", "Q&A", MessageCircleQuestion],
              ] as const).map(([id, label, Icon]) => (
                <button key={id} onClick={() => setTab(id)}
                  className={`flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-3 text-sm font-semibold transition ${tab === id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
                  <Icon size={15} /> {label}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-6">
              {tab === "overview" && lesson && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-bold">{lesson.title}</h2>
                  <p className="whitespace-pre-line text-sm text-muted-foreground">{lesson.description || "No description for this lesson."}</p>
                  <div className="flex flex-wrap gap-3">
                    <button onClick={markComplete}
                      className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold ${doneSet.has(lesson.id) ? "border-primary bg-primary/10 text-primary" : "border-white/15 hover:border-primary"}`}>
                      <CheckCircle2 size={15} /> {doneSet.has(lesson.id) ? "Completed" : "Mark as Completed"}
                    </button>
                    {nextLesson && (
                      <button onClick={() => setLessonId(nextLesson.id)} className="inline-flex items-center gap-2 rounded-full gradient-cta px-5 py-2.5 text-sm font-bold text-primary-foreground">
                        Next Lesson <ArrowRight size={15} />
                      </button>
                    )}
                  </div>
                </div>
              )}
              {tab === "overview" && !lesson && <p className="text-sm text-muted-foreground">No lessons in this course yet.</p>}
              {tab === "notes" && <NotesPanel userId={user.id} courseId={courseId} lesson={lesson} ordered={ordered} />}
              {tab === "assignments" && <AssignmentsPanel user={user} assignments={assignments} />}
              {tab === "resources" && <ResourcesPanel lesson={lesson} course={course} ordered={ordered} />}
              {tab === "qna" && <QnaPanel user={user} courseId={courseId} lesson={lesson} />}
            </div>
          </div>

          {live.length > 0 && (
            <div className={`${card} p-4 sm:p-5`}>
              <p className="mb-3 flex items-center gap-2 font-display font-bold"><Radio size={16} className="text-primary" /> Live Classes</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {live.slice(0, 4).map((c: any) => (
                  <div key={c.id} className="flex items-center gap-3 rounded-xl border border-white/5 p-3">
                    {c.thumbnail_url ? <img src={c.thumbnail_url} alt="" className="h-12 w-20 shrink-0 rounded-lg object-cover" /> : <Video className="shrink-0 text-primary" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{c.title}</p>
                      <p className="text-xs text-muted-foreground">{c.scheduled_at ? new Date(c.scheduled_at).toLocaleString() : [c.schedule_date, c.schedule_time].filter(Boolean).join(" · ")}</p>
                    </div>
                    {c.is_live_now && <span className="rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-destructive-foreground">LIVE</span>}
                  </div>
                ))}
              </div>
              <Link to="/dashboard" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">Join from dashboard <ArrowRight size={12} /></Link>
            </div>
          )}
        </section>

        {/* Right panel */}
        <aside className="order-3 space-y-5 lg:sticky lg:top-20 lg:h-fit">
          <div className={`${card} p-5`}>
            <p className="font-display font-bold">Course Overview</p>
            <div className="mt-4 flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 rounded-full" style={{ background: `conic-gradient(var(--primary) ${pct * 3.6}deg, var(--secondary) 0)` }}>
                <div className="absolute inset-1.5 flex items-center justify-center rounded-full bg-background font-display text-lg font-bold">{pct}%</div>
              </div>
              <p className="text-sm text-muted-foreground">{done} / {total} lessons complete</p>
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex justify-between"><span className="flex items-center gap-2 text-muted-foreground"><Video size={14} /> Total Lessons</span><b>{total}</b></li>
              <li className="flex justify-between"><span className="flex items-center gap-2 text-muted-foreground"><ClipboardList size={14} /> Assignments</span><b>{assignments.length}</b></li>
              <li className="flex justify-between"><span className="flex items-center gap-2 text-muted-foreground"><Award size={14} /> Certificate</span><b>{pct === 100 ? "Unlocked" : "Locked"}</b></li>
            </ul>
          </div>
          {nextLesson && (
            <div className={`${card} p-5`}>
              <p className="mb-3 font-display font-bold">Next Lesson</p>
              <div className="flex gap-3">
                {nextLesson.thumbnail_url && <img src={nextLesson.thumbnail_url} alt="" className="h-14 w-24 shrink-0 rounded-lg object-cover" />}
                <div className="min-w-0"><p className="line-clamp-2 text-sm font-semibold">{nextLesson.title}</p><p className="text-xs text-muted-foreground">{nextLesson.duration}</p></div>
              </div>
              <button onClick={() => setLessonId(nextLesson.id)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full gradient-cta py-2.5 text-sm font-bold text-primary-foreground">
                Go to Lesson <ArrowRight size={14} />
              </button>
            </div>
          )}
          <div className={`${card} p-5`}>
            <p className="flex items-center gap-2 font-display font-bold"><LifeBuoy size={16} className="text-primary" /> Help & Support</p>
            <p className="mt-1 text-xs text-muted-foreground">Stuck somewhere? Ask in the Q&A tab and we'll reply.</p>
            <button onClick={() => setTab("qna")} className="mt-3 text-sm font-semibold text-primary">Ask a question →</button>
          </div>
        </aside>
      </main>

      {playing && (
        <Suspense fallback={null}>
          <VideoPlayer open={!!playing} onClose={() => setPlaying(null)} video={playing} userId={user.id} />
        </Suspense>
      )}
    </div>
  );
}

function NotesPanel({ userId, courseId, lesson, ordered }: { userId: string; courseId: string; lesson: any; ordered: any[] }) {
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const key = ["lesson_notes", userId, courseId];
  const { data: notes = [] } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data } = await supabase.from("lesson_notes").select("id,content,video_id,created_at").eq("user_id", userId).eq("course_id", courseId).order("created_at", { ascending: false });
      return data || [];
    },
  });
  const save = async () => {
    if (!text.trim()) return;
    setBusy(true);
    await supabase.from("lesson_notes").insert({ user_id: userId, course_id: courseId, video_id: lesson?.id ?? null, content: text.trim() });
    setText(""); setBusy(false);
    qc.invalidateQueries({ queryKey: key });
  };
  const remove = async (id: string) => {
    await supabase.from("lesson_notes").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: key });
  };
  const titleOf = (id: string | null) => ordered.find((l) => l.id === id)?.title || "General";
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="note" className="text-sm font-semibold">New note {lesson && <span className="text-muted-foreground">· {lesson.title}</span>}</label>
        <textarea id="note" value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Write the main points from this lesson…"
          className="mt-2 w-full rounded-xl border border-white/10 bg-background p-3 text-sm outline-none focus:border-primary" />
        <button onClick={save} disabled={busy || !text.trim()} className="mt-2 rounded-full gradient-cta px-5 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
          {busy ? "Saving…" : "Save Note"}
        </button>
      </div>
      {notes.length === 0 ? <p className="text-sm text-muted-foreground">No notes yet.</p> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {notes.map((n: any) => (
            <div key={n.id} className="rounded-xl border border-white/10 p-4">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div><p className="text-sm font-bold">{titleOf(n.video_id)}</p><p className="text-[11px] text-muted-foreground">{new Date(n.created_at).toLocaleDateString()}</p></div>
                <button onClick={() => remove(n.id)} aria-label="Delete note" className="text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
              </div>
              <p className="whitespace-pre-line text-sm text-muted-foreground">{n.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AssignmentsPanel({ user, assignments }: { user: any; assignments: any[] }) {
  const qc = useQueryClient();
  const [answers, setAnswers] = useState<Record<string, { answer: string; link: string }>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const ids = assignments.map((a) => a.id);
  const key = ["my_submissions", user.id, ids];
  const { data: subs = [] } = useQuery({
    queryKey: key,
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data } = await supabase.from("assignment_submissions").select("assignment_id,answer,link_url,status,feedback,created_at").eq("user_id", user.id).in("assignment_id", ids);
      return data || [];
    },
  });
  const submit = async (id: string) => {
    const v = answers[id];
    if (!v?.answer?.trim()) return;
    setBusy(id);
    await supabase.from("assignment_submissions").insert({ assignment_id: id, user_id: user.id, user_email: user.email, answer: v.answer.trim(), link_url: v.link?.trim() || null });
    setBusy(null);
    qc.invalidateQueries({ queryKey: key });
  };
  if (!assignments.length) return <p className="text-sm text-muted-foreground">No assignments yet. New assignments will show here.</p>;
  return (
    <div className="space-y-4">
      {assignments.map((a) => {
        const s = subs.find((x: any) => x.assignment_id === a.id);
        const v = answers[a.id] || { answer: "", link: "" };
        return (
          <div key={a.id} className="rounded-xl border border-white/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display font-bold">{a.title}</p>
              {a.due_date && <span className="text-xs text-muted-foreground">Due {new Date(a.due_date).toLocaleDateString()}</span>}
            </div>
            {a.instructions && <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{a.instructions}</p>}
            {s ? (
              <div className="mt-3 rounded-lg bg-primary/5 p-3 text-sm">
                <p className="font-semibold text-primary">{s.status === "reviewed" ? "Reviewed" : "Submitted"}</p>
                <p className="mt-1 whitespace-pre-line text-muted-foreground">{s.answer}</p>
                {s.link_url && <a href={s.link_url} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-primary underline">{s.link_url}</a>}
                {s.feedback && <p className="mt-2 border-t border-white/10 pt-2"><b>Feedback:</b> {s.feedback}</p>}
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                <textarea value={v.answer} onChange={(e) => setAnswers((x) => ({ ...x, [a.id]: { ...v, answer: e.target.value } }))} rows={4} placeholder="Write your answer here…" aria-label="Your answer"
                  className="w-full rounded-xl border border-white/10 bg-background p-3 text-sm outline-none focus:border-primary" />
                <input value={v.link} onChange={(e) => setAnswers((x) => ({ ...x, [a.id]: { ...v, link: e.target.value } }))} placeholder="File link (Google Drive, Docs…) — optional" aria-label="File link"
                  className="w-full rounded-xl border border-white/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
                <button onClick={() => submit(a.id)} disabled={busy === a.id || !v.answer.trim()} className="inline-flex items-center gap-2 rounded-full gradient-cta px-5 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
                  <Send size={14} /> {busy === a.id ? "Submitting…" : "Submit Assignment"}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ResourcesPanel({ lesson, course, ordered }: { lesson: any; course: any; ordered: any[] }) {
  const items = [
    ...(course.pdf_url ? [{ label: "Course material", url: course.pdf_url, from: course.title }] : []),
    ...ordered.filter((l) => l.resource_url).map((l) => ({ label: l.resource_label || "Resource", url: l.resource_url, from: l.title })),
  ];
  return (
    <div className="space-y-4">
      {lesson?.notes && (
        <div className="rounded-xl border border-white/10 p-4">
          <p className="mb-1 text-sm font-bold">Lesson notes</p>
          <p className="whitespace-pre-line text-sm text-muted-foreground">{lesson.notes}</p>
        </div>
      )}
      {items.length === 0 ? <p className="text-sm text-muted-foreground">No resources yet.</p> : items.map((r, i) => (
        <a key={i} href={r.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-white/10 p-3 hover:border-primary">
          <FolderOpen size={18} className="shrink-0 text-primary" />
          <div className="min-w-0"><p className="truncate text-sm font-semibold">{r.label}</p><p className="truncate text-xs text-muted-foreground">{r.from}</p></div>
        </a>
      ))}
    </div>
  );
}

function QnaPanel({ user, courseId, lesson }: { user: any; courseId: string; lesson: any }) {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const key = ["my_questions", user.id, courseId];
  const { data: list = [] } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data } = await supabase.from("course_questions").select("id,question,answer,created_at").eq("user_id", user.id).eq("course_id", courseId).order("created_at", { ascending: false });
      return data || [];
    },
  });
  const ask = async () => {
    if (!q.trim()) return;
    setBusy(true);
    await supabase.from("course_questions").insert({ course_id: courseId, video_id: lesson?.id ?? null, user_id: user.id, user_email: user.email, question: q.trim() });
    setQ(""); setBusy(false);
    qc.invalidateQueries({ queryKey: key });
  };
  return (
    <div className="space-y-4">
      <div>
        <textarea value={q} onChange={(e) => setQ(e.target.value)} rows={3} placeholder="Ask your question about this lesson…" aria-label="Your question"
          className="w-full rounded-xl border border-white/10 bg-background p-3 text-sm outline-none focus:border-primary" />
        <button onClick={ask} disabled={busy || !q.trim()} className="mt-2 inline-flex items-center gap-2 rounded-full gradient-cta px-5 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
          <Send size={14} /> {busy ? "Sending…" : "Ask Question"}
        </button>
      </div>
      {list.length === 0 ? <p className="text-sm text-muted-foreground">No questions yet.</p> : list.map((x: any) => (
        <div key={x.id} className="rounded-xl border border-white/10 p-4 text-sm">
          <p className="font-semibold">{x.question}</p>
          <p className="mt-2 text-muted-foreground">{x.answer ? <><b className="text-primary">Answer:</b> {x.answer}</> : "Waiting for reply…"}</p>
        </div>
      ))}
    </div>
  );
}
