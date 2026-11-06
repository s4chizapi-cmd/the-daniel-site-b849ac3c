import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Trash2, Plus, Send } from "lucide-react";
import ModulesManager from "./ModulesManager";

const input = "w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary";

export default function LearningTab() {
  const qc = useQueryClient();
  const [view, setView] = useState<"modules" | "assignments" | "submissions" | "qna">("modules");
  const [form, setForm] = useState({ course_id: "", title: "", instructions: "", due_date: "" });
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const { data: courses = [] } = useQuery({ queryKey: ["admin_course_list"], queryFn: async () => (await supabase.from("courses").select("id,title").order("created_at")).data || [] });
  const { data: assignments = [] } = useQuery({ queryKey: ["admin_assignments"], queryFn: async () => (await supabase.from("assignments").select("*").order("created_at", { ascending: false })).data || [] });
  const { data: subs = [] } = useQuery({ queryKey: ["admin_submissions"], enabled: view === "submissions", queryFn: async () => (await supabase.from("assignment_submissions").select("*, assignments(title)").order("created_at", { ascending: false })).data || [] });
  const { data: questions = [] } = useQuery({ queryKey: ["admin_questions"], enabled: view === "qna", queryFn: async () => (await supabase.from("course_questions").select("*").order("created_at", { ascending: false })).data || [] });
  const courseName = (id: string) => courses.find((c: any) => c.id === id)?.title || "—";

  const create = async () => {
    if (!form.course_id || !form.title.trim()) return;
    await supabase.from("assignments").insert({ course_id: form.course_id, title: form.title.trim(), instructions: form.instructions || null, due_date: form.due_date || null });
    setForm({ course_id: form.course_id, title: "", instructions: "", due_date: "" });
    qc.invalidateQueries({ queryKey: ["admin_assignments"] });
  };
  const delAssignment = async (id: string) => {
    if (!confirm("Delete this assignment and its submissions?")) return;
    await supabase.from("assignments").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin_assignments"] });
  };
  const review = async (id: string) => {
    await supabase.from("assignment_submissions").update({ status: "reviewed", feedback: drafts[id] || null }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin_submissions"] });
  };
  const answer = async (id: string) => {
    if (!drafts[id]?.trim()) return;
    await supabase.from("course_questions").update({ answer: drafts[id].trim(), answered_at: new Date().toISOString() }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin_questions"] });
  };
  const delQuestion = async (id: string) => {
    await supabase.from("course_questions").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin_questions"] });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {([["modules", "Modules & Lessons"], ["assignments", "Assignments"], ["submissions", "Submissions"], ["qna", "Q&A"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setView(k)} className={`rounded-full px-4 py-2 text-sm font-semibold ${view === k ? "gradient-cta text-primary-foreground" : "border border-border text-muted-foreground"}`}>{l}</button>
        ))}
      </div>

      {view === "modules" && <ModulesManager courses={courses} />}

      {view === "assignments" && (
        <>
          <div className="rounded-2xl border border-border p-4 space-y-3">
            <p className="font-display font-bold">Create Assignment</p>
            <select aria-label="Course" value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })} className={input}>
              <option value="">-- Select Course --</option>
              {courses.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <input aria-label="Title" placeholder="Assignment title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={input} />
            <textarea aria-label="Instructions" placeholder="Instructions" rows={4} value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className={input} />
            <input aria-label="Due date" type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} className={input} />
            <button onClick={create} className="inline-flex items-center gap-2 rounded-full gradient-cta px-5 py-2 text-sm font-bold text-primary-foreground"><Plus size={14} /> Create</button>
          </div>
          {assignments.map((a: any) => (
            <div key={a.id} className="flex items-start justify-between gap-3 rounded-2xl border border-border p-4">
              <div className="min-w-0"><p className="font-bold">{a.title}</p><p className="text-xs text-muted-foreground">{courseName(a.course_id)}{a.due_date ? ` · Due ${a.due_date}` : ""}</p>
                {a.instructions && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{a.instructions}</p>}</div>
              <button onClick={() => delAssignment(a.id)} aria-label="Delete" className="text-muted-foreground hover:text-destructive"><Trash2 size={16} /></button>
            </div>
          ))}
        </>
      )}

      {view === "submissions" && (subs.length === 0 ? <p className="text-sm text-muted-foreground">No submissions yet.</p> : subs.map((s: any) => (
        <div key={s.id} className="rounded-2xl border border-border p-4 space-y-2">
          <div className="flex flex-wrap justify-between gap-2"><p className="font-bold">{s.assignments?.title}</p><span className="text-xs text-muted-foreground">{s.user_email} · {s.status}</span></div>
          <p className="whitespace-pre-line text-sm text-muted-foreground">{s.answer}</p>
          {s.link_url && <a href={s.link_url} target="_blank" rel="noreferrer" className="block truncate text-xs text-primary underline">{s.link_url}</a>}
          <textarea aria-label="Feedback" rows={2} placeholder="Feedback" defaultValue={s.feedback || ""} onChange={(e) => setDrafts({ ...drafts, [s.id]: e.target.value })} className={input} />
          <button onClick={() => review(s.id)} className="rounded-full gradient-cta px-4 py-2 text-xs font-bold text-primary-foreground">Mark Reviewed</button>
        </div>
      )))}

      {view === "qna" && (questions.length === 0 ? <p className="text-sm text-muted-foreground">No questions yet.</p> : questions.map((q: any) => (
        <div key={q.id} className="rounded-2xl border border-border p-4 space-y-2">
          <div className="flex justify-between gap-2"><span className="text-xs text-muted-foreground">{q.user_email} · {courseName(q.course_id)}</span>
            <button onClick={() => delQuestion(q.id)} aria-label="Delete" className="text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button></div>
          <p className="font-semibold">{q.question}</p>
          <textarea aria-label="Answer" rows={2} placeholder="Write answer" defaultValue={q.answer || ""} onChange={(e) => setDrafts({ ...drafts, [q.id]: e.target.value })} className={input} />
          <button onClick={() => answer(q.id)} className="inline-flex items-center gap-2 rounded-full gradient-cta px-4 py-2 text-xs font-bold text-primary-foreground"><Send size={12} /> {q.answer ? "Update Answer" : "Send Answer"}</button>
        </div>
      )))}
    </div>
  );
}
