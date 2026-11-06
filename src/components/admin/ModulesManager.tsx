import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, Video, BookOpen, ChevronDown } from "lucide-react";

const input = "w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary";
const emptyLesson = { title: "", lesson_type: "video", video_url: "", reading_content: "", duration: "", description: "" };

export default function ModulesManager({ courses }: { courses: any[] }) {
  const qc = useQueryClient();
  const [courseId, setCourseId] = useState("");
  const [modTitle, setModTitle] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [lesson, setLesson] = useState<Record<string, typeof emptyLesson>>({});

  const { data: modules = [] } = useQuery({
    queryKey: ["admin_modules", courseId], enabled: !!courseId,
    queryFn: async () => (await supabase.from("course_modules").select("*").eq("course_id", courseId).order("sort_order")).data || [],
  });
  const { data: lessons = [] } = useQuery({
    queryKey: ["admin_module_lessons", courseId], enabled: !!courseId,
    queryFn: async () => (await supabase.from("recorded_videos").select("id,title,lesson_type,module_id,sort_order,duration").eq("course_id", courseId).not("module_id", "is", null).order("sort_order")).data || [],
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin_modules", courseId] }); qc.invalidateQueries({ queryKey: ["admin_module_lessons", courseId] }); qc.invalidateQueries({ queryKey: ["admin_videos"] }); };

  const addModule = async () => {
    if (!modTitle.trim()) return;
    await supabase.from("course_modules").insert({ course_id: courseId, title: modTitle.trim(), sort_order: modules.length + 1 });
    setModTitle(""); refresh();
  };
  const delModule = async (id: string) => {
    if (!confirm("Delete this module? Its lessons will stay but move out of the module.")) return;
    await supabase.from("course_modules").delete().eq("id", id); refresh();
  };
  const addLesson = async (m: any) => {
    const l = lesson[m.id] || emptyLesson;
    if (!l.title.trim()) return;
    if (l.lesson_type === "video" && !l.video_url.trim()) return alert("Add a video link");
    if (l.lesson_type === "reading" && !l.reading_content.trim()) return alert("Write the reading content");
    const count = lessons.filter((x: any) => x.module_id === m.id).length;
    const { error } = await supabase.from("recorded_videos").insert({
      course_id: courseId, module_id: m.id, title: l.title.trim(), lesson_type: l.lesson_type, category: m.title,
      video_url: l.lesson_type === "video" ? l.video_url.trim() : null,
      reading_content: l.lesson_type === "reading" ? l.reading_content : null,
      duration: l.duration || null, description: l.description || null,
      sort_order: m.sort_order * 100 + count + 1, is_active: true,
    });
    if (error) return alert(error.message);
    setLesson({ ...lesson, [m.id]: emptyLesson }); refresh();
  };
  const delLesson = async (id: string) => {
    if (!confirm("Delete this lesson?")) return;
    await supabase.from("recorded_videos").delete().eq("id", id); refresh();
  };

  return (
    <div className="space-y-4">
      <select aria-label="Course" value={courseId} onChange={(e) => setCourseId(e.target.value)} className={input}>
        <option value="">-- Select Course --</option>
        {courses.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>
      {courseId && (
        <>
          <div className="flex gap-2">
            <input aria-label="Module title" placeholder="New module title (e.g. Business Basics)" value={modTitle} onChange={(e) => setModTitle(e.target.value)} className={input} />
            <button onClick={addModule} className="inline-flex shrink-0 items-center gap-1 rounded-full gradient-cta px-4 py-2 text-sm font-bold text-primary-foreground"><Plus size={14} /> Module</button>
          </div>
          {modules.length === 0 && <p className="text-sm text-muted-foreground">No modules yet.</p>}
          {modules.map((m: any, i: number) => {
            const ml = lessons.filter((x: any) => x.module_id === m.id);
            const l = lesson[m.id] || emptyLesson;
            const set = (k: string, v: string) => setLesson({ ...lesson, [m.id]: { ...l, [k]: v } });
            return (
              <div key={m.id} className="rounded-2xl border border-border">
                <div className="flex items-center justify-between gap-2 p-4">
                  <button onClick={() => setOpen(open === m.id ? null : m.id)} className="flex flex-1 items-center gap-2 text-left font-bold">
                    <ChevronDown size={16} className={open === m.id ? "rotate-180" : ""} /> Module {i + 1}: {m.title}
                    <span className="text-xs font-normal text-muted-foreground">({ml.length} lessons)</span>
                  </button>
                  <button onClick={() => delModule(m.id)} aria-label="Delete module" className="text-muted-foreground hover:text-destructive"><Trash2 size={16} /></button>
                </div>
                {open === m.id && (
                  <div className="space-y-3 border-t border-border p-4">
                    {ml.map((x: any, j: number) => (
                      <div key={x.id} className="flex items-center gap-2 text-sm">
                        {x.lesson_type === "reading" ? <BookOpen size={14} className="text-primary" /> : <Video size={14} className="text-primary" />}
                        <span className="flex-1 truncate">{j + 1}. {x.title}</span>
                        <button onClick={() => delLesson(x.id)} aria-label="Delete lesson" className="text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                      </div>
                    ))}
                    <div className="space-y-2 rounded-xl bg-secondary/40 p-3">
                      <p className="text-sm font-semibold">Add lesson</p>
                      <div className="flex gap-2">
                        {(["video", "reading"] as const).map((t) => (
                          <button key={t} onClick={() => set("lesson_type", t)} className={`rounded-full px-4 py-1.5 text-xs font-bold ${l.lesson_type === t ? "gradient-cta text-primary-foreground" : "border border-border text-muted-foreground"}`}>
                            {t === "video" ? "Video" : "Reading"}
                          </button>
                        ))}
                      </div>
                      <input aria-label="Lesson title" placeholder="Lesson title" value={l.title} onChange={(e) => set("title", e.target.value)} className={input} />
                      {l.lesson_type === "video" ? (
                        <>
                          <input aria-label="Video link" placeholder="Video link (Google Drive / YouTube / file URL)" value={l.video_url} onChange={(e) => set("video_url", e.target.value)} className={input} />
                          <input aria-label="Duration" placeholder="Duration (e.g. 12:30)" value={l.duration} onChange={(e) => set("duration", e.target.value)} className={input} />
                        </>
                      ) : (
                        <textarea aria-label="Reading content" rows={8} placeholder="Write the reading lesson here…" value={l.reading_content} onChange={(e) => set("reading_content", e.target.value)} className={input} />
                      )}
                      <textarea aria-label="Short description" rows={2} placeholder="Short description (optional)" value={l.description} onChange={(e) => set("description", e.target.value)} className={input} />
                      <button onClick={() => addLesson(m)} className="inline-flex items-center gap-1 rounded-full gradient-cta px-4 py-2 text-xs font-bold text-primary-foreground"><Plus size={12} /> Add Lesson</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
