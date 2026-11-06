import { lazy, Suspense, useEffect, useState, useRef, type ElementType } from "react";
import { useNavigate, Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { BookOpen, Video, Package, Radio, LogOut, Plus, Trash2, Edit2, Save, X, Home, Eye, EyeOff, CreditCard, Settings, CheckCircle, XCircle, Clock, Youtube, Upload, FileText, Loader2, Users, ShieldOff, Mail, ClipboardList } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import UsersTab from "@/components/admin/UsersTab";
import EmailBroadcastTab from "@/components/admin/EmailBroadcastTab";
import LearningTab from "@/components/admin/LearningTab";

const LiveRoom = lazy(() => import("@/components/LiveRoom"));

type Tab = "courses" | "live_classes" | "videos" | "products" | "youtube" | "requests" | "users" | "email" | "learning" | "settings";

const tabs: { key: Tab; label: string; icon: ElementType }[] = [
  { key: "courses", label: "Courses", icon: BookOpen },
  { key: "live_classes", label: "Live Classes", icon: Radio },
  { key: "videos", label: "Videos", icon: Video },
  { key: "youtube", label: "YouTube", icon: Youtube },
  { key: "products", label: "Products", icon: Package },
  { key: "users", label: "Users", icon: Users },
  { key: "email", label: "Email", icon: Mail },
  { key: "learning", label: "Modules & Assignments", icon: ClipboardList },
  { key: "settings", label: "Settings", icon: Settings },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<Tab>("courses");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isAdding, setIsAdding] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const [authState, setAuthState] = useState<"checking" | "ok" | "denied">("checking");
  const [broadcastingClass, setBroadcastingClass] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    let isMounted = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && isMounted) navigate("/admin");
    });
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!isMounted) return;
      if (!session?.user) { setAuthState("denied"); navigate("/admin"); return; }
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", session.user.id);
      if (!isMounted) return;
      if (roles?.some((r) => r.role === "admin")) {
        setAuthState("ok");
      } else {
        setAuthState("denied");
        toast.error("Admin access required");
        setTimeout(() => navigate("/admin"), 600);
      }
    })();
    return () => { isMounted = false; subscription.unsubscribe(); };
  }, [navigate]);

  const { data: courses } = useQuery({ queryKey: ["admin_courses"], enabled: authState === "ok" && ["courses", "live_classes", "videos"].includes(activeTab), queryFn: async () => { const { data } = await supabase.from("courses").select("*").order("created_at"); return data || []; } });
  const { data: liveClasses } = useQuery({ queryKey: ["admin_live_classes"], enabled: authState === "ok" && activeTab === "live_classes", queryFn: async () => { const { data } = await supabase.from("live_classes").select("*, courses(title)").order("created_at"); return data || []; } });
  const { data: videos } = useQuery({ queryKey: ["admin_videos"], enabled: authState === "ok" && activeTab === "videos", queryFn: async () => { const { data } = await supabase.from("recorded_videos").select("*, courses(title)").order("created_at"); return data || []; } });
  const { data: products } = useQuery({ queryKey: ["admin_products"], enabled: authState === "ok" && activeTab === "products", queryFn: async () => { const { data } = await supabase.from("products").select("*").order("created_at"); return data || []; } });
  const { data: youtubeVideos } = useQuery({ queryKey: ["admin_youtube"], enabled: authState === "ok" && activeTab === "youtube", queryFn: async () => { const { data } = await supabase.from("youtube_videos").select("*").order("created_at"); return data || []; } });
  const { data: requests } = useQuery({
    queryKey: ["admin_requests"],
    enabled: authState === "ok" && activeTab === "requests",
    queryFn: async () => {
      const { data } = await supabase.from("payment_requests").select("*, courses(title)").order("created_at", { ascending: false });
      return data || [];
    },
  });
  const { data: siteSettings } = useQuery({
    queryKey: ["admin_settings"],
    enabled: authState === "ok" && activeTab === "settings",
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").order("key");
      return data || [];
    },
  });

  const getTableName = (): "courses" | "live_classes" | "products" | "recorded_videos" | "youtube_videos" | "payment_requests" | "site_settings" => {
    if (activeTab === "videos") return "recorded_videos";
    if (activeTab === "youtube") return "youtube_videos";
    if (activeTab === "requests") return "payment_requests";
    if (activeTab === "settings") return "site_settings";
    if (activeTab === "users") return "courses"; // unused for users tab
    return activeTab as "courses" | "live_classes" | "products";
  };

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from(getTableName()).delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: [`admin_${activeTab}`] }); toast.success("Deleted!"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { error } = await supabase.from(getTableName()).update({ is_active: !isActive } as any).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: [`admin_${activeTab}`] }); queryClient.invalidateQueries({ queryKey: [activeTab] }); toast.success("Status updated!"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveMutation = useMutation({
    mutationFn: async ({ id, data }: { id?: string; data: Record<string, unknown> }) => {
      const tn = getTableName();
      if (id) { const { error } = await supabase.from(tn).update(data as any).eq("id", id); if (error) throw error; }
      else { const { error } = await supabase.from(tn).insert(data as any); if (error) throw error; }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`admin_${activeTab}`] });
      queryClient.invalidateQueries({ queryKey: [activeTab] });
      setEditingId(null); setIsAdding(false); setFormData({});
      toast.success("Saved!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // Approve payment request: update status + create enrollment
  const approveRequest = useMutation({
    mutationFn: async (req: any) => {
      const { error: updateError } = await supabase.from("payment_requests").update({ status: "approved" } as any).eq("id", req.id);
      if (updateError) throw updateError;
      const { error: enrollError } = await supabase.from("enrollments").insert({
        user_id: req.user_id,
        course_id: req.course_id,
      } as any);
      if (enrollError && !enrollError.message.includes("duplicate")) throw enrollError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_requests"] });
      toast.success("Approved! User enrolled in course. ✅");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rejectRequest = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("payment_requests").update({ status: "rejected" } as any).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_requests"] });
      toast.success("Request rejected.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveSettingMutation = useMutation({
    mutationFn: async ({ id, value }: { id: string; value: string }) => {
      const { error } = await supabase.from("site_settings").update({ value } as any).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_settings"] });
      queryClient.invalidateQueries({ queryKey: ["site_settings"] });
      toast.success("Setting saved!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleLogout = async () => { await supabase.auth.signOut(); navigate("/admin"); };

  const getItems = (): Record<string, unknown>[] => {
    switch (activeTab) {
      case "courses": return courses || [];
      case "live_classes": return liveClasses || [];
      case "videos": return videos || [];
      case "products": return products || [];
      case "youtube": return youtubeVideos || [];
      default: return [];
    }
  };

  const getFields = (): { key: string; label: string; type?: string }[] => {
    switch (activeTab) {
      case "courses": return [{ key: "title", label: "Title" }, { key: "description", label: "Description" }, { key: "price", label: "Price" }, { key: "original_price", label: "Original Price" }, { key: "tag", label: "Tag" }, { key: "duration", label: "Duration" }, { key: "level", label: "Level (Beginner / Intermediate / Advanced)" }, { key: "language", label: "Language (e.g. English / Hindi)" }, { key: "instructor", label: "Instructor Name" }, { key: "features", label: "Features (comma separated)", type: "list" }, { key: "learning_outcomes", label: "What you'll learn (comma separated)", type: "list" }, { key: "requirements", label: "Requirements (comma separated)", type: "list" }, { key: "image_url", label: "Thumbnail Image", type: "thumbnail" }, { key: "external_link", label: "External Link (free/direct access URL)" }, { key: "pdf_url", label: "PDF / Material", type: "pdf" }];
      case "live_classes": return [{ key: "title", label: "Title" }, { key: "description", label: "Description" }, { key: "class_type", label: "Type", type: "class_type" }, { key: "scheduled_at", label: "Scheduled Start (date & time)", type: "datetime" }, { key: "schedule_date", label: "Display Date (optional)", type: "date" }, { key: "schedule_time", label: "Display Time (optional)", type: "time" }, { key: "is_live_now", label: "🔴 Go Live Now (broadcast active)", type: "toggle" }, { key: "spots", label: "Spots" }, { key: "thumbnail_url", label: "Thumbnail Image", type: "thumbnail" }, { key: "meeting_link", label: "Meeting / Broadcast Link" }, { key: "course_id", label: "Link to Course" }, { key: "pdf_url", label: "PDF / Material", type: "pdf" }];
      case "videos": return [{ key: "title", label: "Title" }, { key: "description", label: "Description" }, { key: "category", label: "Category (e.g. Basics, Advanced, Tools, Bonus)" }, { key: "sort_order", label: "Sort Order (lower = first)", type: "number" }, { key: "is_preview", label: "🎁 Free Preview (visible without purchase)", type: "toggle" }, { key: "video_url", label: "Video File / URL", type: "video" }, { key: "thumbnail_url", label: "Thumbnail URL (or upload below)", type: "thumbnail" }, { key: "duration", label: "Duration (e.g. 12:34)" }, { key: "notes", label: "Lesson Notes (shown below video)" }, { key: "resource_label", label: "Resource Label (e.g. Worksheet, Slides)" }, { key: "resource_url", label: "Resource Download URL" }, { key: "course_id", label: "Link to Course" }];
      case "youtube": return [{ key: "title", label: "Video Title" }, { key: "youtube_id", label: "YouTube Video ID (e.g. LzjPV5zmejI)" }];
      case "products": return [{ key: "title", label: "Title" }, { key: "subtitle", label: "Subtitle" }, { key: "description", label: "Description" }, { key: "price", label: "Price" }, { key: "icon", label: "Icon (Zap/BarChart3)" }, { key: "cta_text", label: "CTA Text" }, { key: "features", label: "Features (comma separated)" }, { key: "external_link", label: "External Link" }];
      default: return [];
    }
  };

  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoSpeed, setVideoSpeed] = useState<string>("");

  const handlePdfUpload = async (file: File, fieldKey: string) => {
    setUploadingPdf(true);
    try {
      const ext = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
      const filePath = `${activeTab}/${fileName}`;
      const { error } = await supabase.storage.from('course-materials').upload(filePath, file);
      if (error) throw error;
      const { data: signed, error: sErr } = await supabase.storage.from('course-materials').createSignedUrl(filePath, 60 * 60 * 24 * 365 * 10);
      if (sErr) throw sErr;
      setFormData(prev => ({ ...prev, [fieldKey]: signed.signedUrl }));
      toast.success("File uploaded! ✅");
    } catch (e: any) {
      toast.error("Upload failed: " + e.message);
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleVideoUpload = async (file: File, fieldKey: string) => {
    setUploadingVideo(true);
    setVideoProgress(0);
    setVideoSpeed("");
    const ext = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
    const filePath = `recordings/${fileName}`;
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    toast.info(`Uploading ${sizeMB} MB — large videos use resumable chunks.`);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not signed in");
      const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL as string;
      const { Upload: TusUpload } = await import("tus-js-client");
      const start = Date.now();
      await new Promise<void>((resolve, reject) => {
        const upload = new TusUpload(file, {
          endpoint: `${supabaseUrl}/storage/v1/upload/resumable`,
          retryDelays: [0, 1000, 3000, 5000, 10000],
          headers: {
            authorization: `Bearer ${session.access_token}`,
            "x-upsert": "true",
          },
          uploadDataDuringCreation: true,
          removeFingerprintOnSuccess: true,
          metadata: {
            bucketName: "videos",
            objectName: filePath,
            contentType: file.type || "video/mp4",
            cacheControl: "3600",
          },
          chunkSize: 6 * 1024 * 1024, // 6MB — Supabase TUS requires fixed chunk size
          onError: (err) => reject(err),
          onProgress: (sent, total) => {
            const pct = Math.round((sent / total) * 100);
            setVideoProgress(pct);
            const elapsed = (Date.now() - start) / 1000;
            const mbps = elapsed > 0 ? (sent / (1024 * 1024) / elapsed).toFixed(1) : "0";
            setVideoSpeed(`${mbps} MB/s`);
          },
          onSuccess: () => resolve(),
        });
        upload.findPreviousUploads().then((prev) => {
          if (prev.length) upload.resumeFromPreviousUpload(prev[0]);
          upload.start();
        });
      });
      setFormData(prev => ({ ...prev, [fieldKey]: `storage:videos/${filePath}` }));
      toast.success(`Video uploaded! ${sizeMB} MB ✅`);
    } catch (e: any) {
      toast.error("Upload failed: " + (e?.message || String(e)));
    } finally {
      setUploadingVideo(false);
      setVideoProgress(0);
      setVideoSpeed("");
    }
  };

  const startEdit = (item: Record<string, unknown>) => {
    setEditingId(item.id as string);
    const fd: Record<string, string> = {};
    getFields().forEach((f) => { const val = item[f.key]; fd[f.key] = Array.isArray(val) ? val.join(", ") : (val as string) || ""; });
    setFormData(fd);
    setIsAdding(false);
  };

  const startAdd = () => { setIsAdding(true); setEditingId(null); const fd: Record<string, string> = {}; getFields().forEach((f) => { fd[f.key] = ""; }); setFormData(fd); };

  const handleSave = () => {
    const data: Record<string, unknown> = {};
    getFields().forEach((f) => {
      if (f.key === "features" || f.type === "list") data[f.key] = (formData[f.key] as string)?.split(",").map((s: string) => s.trim()).filter(Boolean) || [];
      else if (f.type === "toggle") data[f.key] = !!formData[f.key];
      else if (f.type === "number") data[f.key] = formData[f.key] === "" || formData[f.key] == null ? 0 : Number(formData[f.key]);
      else if (f.key === "course_id") data[f.key] = formData[f.key] || null;
      else data[f.key] = formData[f.key] || null;
    });
    if (!formData.title) { toast.error("Title is required"); return; }
    saveMutation.mutate({ id: editingId || undefined, data });
  };

  const isCrudTab = ["courses", "live_classes", "videos", "products", "youtube"].includes(activeTab);
  const items = isCrudTab ? getItems() : [];

  if (authState === "checking") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <Loader2 size={16} className="animate-spin" /> Verifying admin access...
        </div>
      </div>
    );
  }
  if (authState === "denied") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <ShieldOff size={42} className="mx-auto text-destructive mb-3" />
          <h2 className="font-display text-xl font-bold text-foreground">Access denied</h2>
          <p className="text-sm text-muted-foreground mt-1">Redirecting to admin login...</p>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <Home size={16} /> Home
            </Link>
            <h1 className="font-display text-xl font-black text-gradient">Admin Dashboard</h1>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary transition-colors">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => { setActiveTab(tab.key); setEditingId(null); setIsAdding(false); }}
              className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all ${activeTab === tab.key ? "gradient-cta text-primary-foreground shadow-lg glow-primary" : "border border-border bg-background text-muted-foreground hover:bg-secondary"}`}>
              <tab.icon size={16} /> <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* CRUD Tabs */}
        {isCrudTab && (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-6">
              <h2 className="font-display text-2xl font-extrabold text-foreground capitalize">{activeTab.replace("_", " ")}</h2>
              <button onClick={startAdd} className="flex items-center gap-2 rounded-full gradient-accent px-5 py-2.5 text-sm font-bold text-accent-foreground transition-transform hover:scale-105 shadow-md">
                <Plus size={16} /> Add New
              </button>
            </div>

            {(isAdding || editingId) && (
              <div className="mb-8 rounded-2xl border border-primary/20 bg-card p-6 shadow-elevated">
                <div className="flex justify-between items-center mb-5">
                  <h3 className="font-display text-lg font-bold text-foreground">{isAdding ? "Add New" : "Edit Item"}</h3>
                  <button onClick={() => { setIsAdding(false); setEditingId(null); }} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {getFields().map((field) => (
                    <div key={field.key}>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{field.label}</label>
                      {field.key === "course_id" ? (
                        <select value={formData[field.key] || ""} onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                          className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                          <option value="">-- No Course --</option>
                          {(courses || []).map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
                        </select>
                      ) : field.type === "class_type" ? (
                        <select value={formData[field.key] || ""} onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                          className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                          <option value="">-- Select Type --</option>
                          <option value="Live">🔴 Live</option>
                          <option value="Recorded">📹 Recorded</option>
                        </select>
                      ) : field.type === "date" ? (
                        <input type="date" value={formData[field.key] || ""} onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                          className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                      ) : field.type === "time" ? (
                        <input type="time" value={formData[field.key] || ""} onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                          className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                      ) : field.type === "pdf" ? (
                        <div className="mt-1.5">
                          {formData[field.key] && (
                            <div className="flex items-center gap-2 mb-2 text-sm text-accent">
                              <FileText size={14} />
                              <a href={formData[field.key]} target="_blank" rel="noreferrer" className="underline truncate max-w-[200px]">View uploaded file</a>
                              <button onClick={() => setFormData(prev => ({ ...prev, [field.key]: "" }))} className="text-destructive hover:text-destructive/80"><X size={14} /></button>
                            </div>
                          )}
                          <label className="flex items-center gap-2 cursor-pointer rounded-xl border border-dashed border-primary/30 bg-primary/5 px-4 py-3 text-sm text-primary font-medium hover:bg-primary/10 transition-colors">
                            {uploadingPdf ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                            {uploadingPdf ? "Uploading..." : "Upload PDF / File"}
                            <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.png,.webp" className="hidden"
                              onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePdfUpload(f, field.key); e.target.value = ""; }} />
                          </label>
                        </div>
                      ) : field.type === "video" ? (
                        <div className="mt-1.5">
                          {formData[field.key] && (
                            <div className="flex items-center gap-2 mb-2 text-sm text-accent">
                              <Video size={14} />
                              <a href={formData[field.key]} target="_blank" rel="noreferrer" className="underline truncate max-w-[200px]">View video</a>
                              <button onClick={() => setFormData(prev => ({ ...prev, [field.key]: "" }))} className="text-destructive hover:text-destructive/80"><X size={14} /></button>
                            </div>
                          )}
                          <label className={`flex items-center gap-2 cursor-pointer rounded-xl border border-dashed border-accent/30 bg-accent/5 px-4 py-3 text-sm text-accent font-medium hover:bg-accent/10 transition-colors ${uploadingVideo ? 'pointer-events-none opacity-80' : ''}`}>
                            {uploadingVideo ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                            {uploadingVideo ? `Uploading… ${videoProgress}%${videoSpeed ? ` · ${videoSpeed}` : ''}` : "Upload Video File (large files OK — resumable)"}
                            <input type="file" accept="video/*" className="hidden" disabled={uploadingVideo}
                              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleVideoUpload(f, field.key); e.target.value = ""; }} />
                          </label>
                          {uploadingVideo && (
                            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-accent/10">
                              <div className="h-full bg-accent transition-all" style={{ width: `${videoProgress}%` }} />
                            </div>
                          )}
                          <p className="mt-1.5 text-xs text-muted-foreground">Or paste a Google Drive link / video URL (Drive link auto-embeds — no upload needed):</p>
                          <input value={formData[field.key] || ""} onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            placeholder="https://drive.google.com/file/d/FILE_ID/view  (set sharing to 'Anyone with link')" />
                        </div>
                      ) : field.type === "datetime" ? (
                        <input type="datetime-local"
                          value={formData[field.key] ? new Date(formData[field.key] as string).toISOString().slice(0, 16) : ""}
                          onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value ? new Date(e.target.value).toISOString() : null }))}
                          className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                      ) : field.type === "toggle" ? (
                        <label className="mt-1.5 flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 cursor-pointer hover:border-primary/40 transition">
                          <input type="checkbox"
                            checked={!!formData[field.key]}
                            onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.checked }))}
                            className="h-5 w-5 accent-destructive cursor-pointer" />
                          <span className="text-sm font-medium text-foreground">{field.key === "is_live_now" ? (formData[field.key] ? "Broadcasting LIVE — students can join instantly" : "Not live — toggle on when ready to start") : (formData[field.key] ? `✓ ${field.label} — enabled` : `${field.label} — disabled`)}</span>
                        </label>
                      ) : field.type === "number" ? (
                        <input type="number" value={formData[field.key] ?? ""} onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                          className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                          placeholder="0" />
                      ) : field.type === "thumbnail" ? (
                        <div className="mt-1.5 space-y-2">
                          {formData[field.key] && (
                            <div className="relative inline-block">
                              <img src={formData[field.key]} alt="thumbnail" className="h-24 rounded-lg border border-border object-cover" />
                              <button onClick={() => setFormData(prev => ({ ...prev, [field.key]: "" }))} className="absolute -top-2 -right-2 rounded-full bg-destructive p-1 text-destructive-foreground"><X size={12} /></button>
                            </div>
                          )}
                          <label className="flex items-center gap-2 cursor-pointer rounded-xl border border-dashed border-primary/30 bg-primary/5 px-4 py-3 text-sm text-primary font-medium hover:bg-primary/10 transition-colors w-fit">
                            {uploadingPdf ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                            {uploadingPdf ? "Uploading..." : "Upload Thumbnail Image"}
                            <input type="file" accept="image/*" className="hidden"
                              onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePdfUpload(f, field.key); e.target.value = ""; }} />
                          </label>
                          <input value={formData[field.key] || ""} onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                            className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            placeholder="Or paste image URL" />
                        </div>
                      ) : (
                        <input value={formData[field.key] || ""} onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                          className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                          placeholder={field.label} />
                      )}
                    </div>
                  ))}
                </div>
                <button onClick={handleSave} disabled={saveMutation.isPending}
                  className="mt-5 flex items-center gap-2 rounded-full gradient-cta px-6 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50 shadow-lg">
                  <Save size={16} /> {saveMutation.isPending ? "Saving..." : "Save"}
                </button>
              </div>
            )}

            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id as string} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:shadow-elevated">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-display font-bold text-foreground">{item.title as string}</h4>
                    <p className="text-sm text-muted-foreground line-clamp-1 mt-0.5">{item.description as string}</p>
                    <div className="mt-1.5 flex flex-wrap gap-3 text-xs">
                      {item.price && <span className="font-semibold text-primary">{item.price as string}</span>}
                      {item.class_type && <span className={`font-semibold ${item.class_type === "Live" ? "text-destructive" : "text-accent"}`}>{item.class_type as string}</span>}
                      {item.schedule_date && <span className="text-muted-foreground">📅 {item.schedule_date as string}</span>}
                      {item.schedule_time && <span className="text-muted-foreground">🕐 {item.schedule_time as string}</span>}
                      {(item as any).courses?.title && <span className="font-semibold text-orange">📚 {(item as any).courses.title}</span>}
                      {(item as any).pdf_url && <a href={(item as any).pdf_url} target="_blank" rel="noreferrer" className="font-semibold text-cyan flex items-center gap-1"><FileText size={12} /> PDF</a>}
                      <span className={`font-semibold ${item.is_active ? "text-accent" : "text-destructive"}`}>{item.is_active ? "● Active" : "● Inactive"}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {activeTab === "live_classes" && (
                      <button
                        onClick={() => setBroadcastingClass({ id: item.id as string, title: item.title as string })}
                        className="rounded-xl bg-destructive p-2.5 text-destructive-foreground hover:scale-105 transition-transform"
                        title="Open broadcast room"
                      >
                        <Radio size={16} />
                      </button>
                    )}
                    <button onClick={() => toggleActiveMutation.mutate({ id: item.id as string, isActive: !!item.is_active })}
                      className={`rounded-xl border border-border bg-background p-2.5 transition-colors ${item.is_active ? "text-accent hover:text-destructive" : "text-destructive hover:text-accent"}`}>
                      {item.is_active ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    <button onClick={() => startEdit(item)} className="rounded-xl border border-border bg-background p-2.5 text-muted-foreground hover:text-primary hover:border-primary/30 transition-colors">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => deleteMutation.mutate(item.id as string)} className="rounded-xl border border-border bg-background p-2.5 text-muted-foreground hover:text-destructive hover:border-destructive/30 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
              {items.length === 0 && (
                <div className="rounded-2xl border border-border bg-card py-12 text-center shadow-card">
                  <p className="text-muted-foreground">No items yet. Click "Add New" to get started. 🚀</p>
                </div>
              )}

              {/* Example format guide - only show when no items */}
              {items.length === 0 && <div className="mt-10">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                  💡 Example Format — Aise dikhega website pe
                </h3>
                <div className="rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-6">
                  {activeTab === "courses" && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-xs font-bold text-orange bg-orange/10 rounded-full px-2 py-0.5">🔥 Bestseller</span>
                            <h4 className="mt-2 font-display font-bold text-foreground">Whop Business Mastery</h4>
                            <p className="text-sm text-muted-foreground mt-1">Learn to build & scale your Whop store from zero to profit.</p>
                            <div className="mt-2 flex gap-3 text-xs">
                              <span className="text-primary font-bold">₹999</span>
                              <span className="text-muted-foreground line-through">₹2999</span>
                              <span className="text-accent">⏱ 4 weeks</span>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {["Live Sessions", "Recorded Videos", "1-on-1 Support"].map(f => (
                                <span key={f} className="text-[10px] bg-secondary rounded-full px-2 py-0.5 text-muted-foreground">{f}</span>
                              ))}
                            </div>
                          </div>
                          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <BookOpen size={24} />
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground bg-card rounded-lg p-3 border border-border">
                        <p className="font-semibold text-foreground mb-1">📝 Fields to fill:</p>
                        <p><strong>Title:</strong> Whop Business Mastery</p>
                        <p><strong>Description:</strong> Learn to build & scale...</p>
                        <p><strong>Price:</strong> ₹999</p>
                        <p><strong>Original Price:</strong> ₹2999</p>
                        <p><strong>Tag:</strong> 🔥 Bestseller</p>
                        <p><strong>Duration:</strong> 4 weeks</p>
                        <p><strong>Features:</strong> Live Sessions, Recorded Videos, 1-on-1 Support</p>
                        <p><strong>Image URL:</strong> https://example.com/image.jpg</p>
                        <p><strong>External Link:</strong> (optional) direct access URL for free courses</p>
                      </div>
                    </div>
                  )}

                  {activeTab === "live_classes" && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold bg-destructive/10 text-destructive rounded-full px-2.5 py-1 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-destructive animate-pulse" /> Live</span>
                          <span className="text-xs text-muted-foreground">20 Seats</span>
                        </div>
                        <h4 className="mt-3 font-display font-bold text-foreground">Whop Business Live Workshop</h4>
                        <p className="text-sm text-muted-foreground mt-1">Interactive live session with Q&A</p>
                        <div className="mt-3 flex gap-3 text-xs text-muted-foreground">
                          <span>📅 Every Sunday</span>
                          <span>🕐 8:00 PM IST</span>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground bg-card rounded-lg p-3 border border-border">
                        <p className="font-semibold text-foreground mb-1">📝 Fields to fill:</p>
                        <p><strong>Title:</strong> Whop Business Live Workshop</p>
                        <p><strong>Description:</strong> Interactive live session...</p>
                        <p><strong>Type:</strong> Live or Recorded</p>
                        <p><strong>Schedule Date:</strong> Every Sunday</p>
                        <p><strong>Schedule Time:</strong> 8:00 PM IST</p>
                        <p><strong>Spots:</strong> 20 Seats</p>
                        <p><strong>Meeting Link:</strong> https://meet.google.com/xyz</p>
                        <p><strong>Link to Course:</strong> (optional) select a course</p>
                      </div>
                    </div>
                  )}

                  {activeTab === "videos" && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex gap-4">
                          <div className="w-28 h-20 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                            <Video size={24} className="text-muted-foreground" />
                          </div>
                          <div>
                            <h4 className="font-display font-bold text-foreground">SMM Panel Setup Guide</h4>
                            <p className="text-sm text-muted-foreground mt-1">Step-by-step panel setup tutorial</p>
                            <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
                              <span>⏱ 45 mins</span>
                              <span className="text-accent">📹 Watch Now</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground bg-card rounded-lg p-3 border border-border">
                        <p className="font-semibold text-foreground mb-1">📝 Fields to fill:</p>
                        <p><strong>Title:</strong> SMM Panel Setup Guide</p>
                        <p><strong>Description:</strong> Step-by-step panel setup...</p>
                        <p><strong>Video URL:</strong> https://youtube.com/watch?v=xyz</p>
                        <p><strong>Thumbnail URL:</strong> https://example.com/thumb.jpg</p>
                        <p><strong>Duration:</strong> 45 mins</p>
                        <p><strong>Link to Course:</strong> (optional) select a course</p>
                      </div>
                    </div>
                  )}

                  {activeTab === "youtube" && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex gap-4 items-center">
                          <div className="w-28 h-20 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                            <Youtube size={28} className="text-destructive" />
                          </div>
                          <div>
                            <h4 className="font-display font-bold text-foreground">How I Made ₹50K in 30 Days</h4>
                            <p className="text-xs text-muted-foreground mt-1">YouTube ID: <code className="bg-secondary px-1.5 py-0.5 rounded">LzjPV5zmejI</code></p>
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground bg-card rounded-lg p-3 border border-border">
                        <p className="font-semibold text-foreground mb-1">📝 Fields to fill:</p>
                        <p><strong>Video Title:</strong> How I Made ₹50K in 30 Days</p>
                        <p><strong>YouTube Video ID:</strong> LzjPV5zmejI (URL ke end me jo code hota hai, e.g. youtube.com/watch?v=<strong>LzjPV5zmejI</strong>)</p>
                      </div>
                    </div>
                  )}

                  {activeTab === "products" && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">⚡</div>
                          <div>
                            <h4 className="font-display font-bold text-foreground">SMM Panel Reseller</h4>
                            <p className="text-xs text-muted-foreground">Start your own SMM Panel business</p>
                            <p className="text-sm font-bold text-primary mt-1">₹499/mo</p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {["Unlimited Orders", "API Access", "24/7 Support"].map(f => (
                                <span key={f} className="text-[10px] bg-secondary rounded-full px-2 py-0.5 text-muted-foreground">{f}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground bg-card rounded-lg p-3 border border-border">
                        <p className="font-semibold text-foreground mb-1">📝 Fields to fill:</p>
                        <p><strong>Title:</strong> SMM Panel Reseller</p>
                        <p><strong>Subtitle:</strong> Start your own SMM Panel business</p>
                        <p><strong>Description:</strong> Detailed description...</p>
                        <p><strong>Price:</strong> ₹499/mo</p>
                        <p><strong>Icon:</strong> Zap or BarChart3</p>
                        <p><strong>CTA Text:</strong> Get Started</p>
                        <p><strong>Features:</strong> Unlimited Orders, API Access, 24/7 Support</p>
                        <p><strong>External Link:</strong> https://example.com/buy</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>}
            </div>
          </>
        )}

        {/* Users Tab */}
        {activeTab === "email" && <EmailBroadcastTab />}
        {activeTab === "learning" && <LearningTab />}
        {activeTab === "users" && (
          <UsersTab courses={courses || []} />
        )}

        {/* Payment Requests Tab */}
        {activeTab === "requests" && (
          <>
            <h2 className="font-display text-2xl font-extrabold text-foreground mb-6">Payment Requests</h2>
            <div className="space-y-3">
              {(requests || []).map((req: any) => (
                <div key={req.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-display font-bold text-foreground">{req.courses?.title || "Unknown Course"}</h4>
                      <div className="mt-2 grid gap-1 text-sm text-muted-foreground">
                        <span><strong>Name:</strong> {req.user_name}</span>
                        <span><strong>Email:</strong> {req.user_email}</span>
                        {req.user_phone && <span><strong>Phone:</strong> {req.user_phone}</span>}
                        {req.telegram_username && <span><strong>Telegram:</strong> {req.telegram_username}</span>}
                        <span><strong>Amount:</strong> {req.amount}</span>
                        {req.payment_id && (
                          <span className="break-all">
                            <strong>Txn ID:</strong>{" "}
                            <span className="font-mono text-foreground">{req.payment_id}</span>
                            <button
                              type="button"
                              onClick={() => { navigator.clipboard?.writeText(req.payment_id); }}
                              className="ml-2 text-xs text-primary hover:underline"
                            >copy</button>
                          </span>
                        )}
                        <span><strong>Date:</strong> {new Date(req.created_at).toLocaleString("en-IN")}</span>
                      </div>
                      {req.payment_screenshot_url && (
                        <a
                          href={req.payment_screenshot_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-block group"
                        >
                          <img
                            src={req.payment_screenshot_url}
                            alt="Payment screenshot"
                            className="h-32 w-auto rounded-lg border border-border object-cover group-hover:opacity-90 transition"
                          />
                          <span className="block text-xs text-primary mt-1 group-hover:underline">View full screenshot →</span>
                        </a>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize flex items-center gap-1.5 ${
                        req.status === "approved" ? "bg-accent/10 text-accent" :
                        req.status === "rejected" ? "bg-destructive/10 text-destructive" :
                        "bg-orange/10 text-orange"
                      }`}>
                        {req.status === "approved" ? <CheckCircle size={12} /> : req.status === "rejected" ? <XCircle size={12} /> : <Clock size={12} />}
                        {req.status}
                      </span>
                      {req.status === "pending" && (
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => approveRequest.mutate(req)} disabled={approveRequest.isPending}
                            className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-bold text-accent-foreground shadow-md transition-transform hover:scale-105 disabled:opacity-50">
                            <CheckCircle size={14} /> {approveRequest.isPending ? "Approving..." : "Approve"}
                          </button>
                          <button onClick={() => rejectRequest.mutate(req.id)}
                            className="flex items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/5 px-4 py-2 text-xs font-bold text-destructive transition-colors hover:bg-destructive/10">
                            <XCircle size={14} /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {(!requests || requests.length === 0) && (
                <div className="rounded-2xl border border-border bg-card py-20 text-center shadow-card">
                  <p className="text-muted-foreground">No payment requests yet. 📭</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <>
            <h2 className="font-display text-2xl font-extrabold text-foreground mb-6">Site Settings</h2>
            <div className="space-y-4">
              {(siteSettings || []).filter((s: any) => !/payment|upi/i.test(s.key)).map((setting: any) => (
                <SettingRow key={setting.id} setting={setting} onSave={saveSettingMutation.mutate} isPending={saveSettingMutation.isPending} />
              ))}
              {(!siteSettings || siteSettings.length === 0) && (
                <div className="rounded-2xl border border-border bg-card py-20 text-center shadow-card">
                  <p className="text-muted-foreground">No settings configured. 📭</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
    {broadcastingClass && (
      <Suspense fallback={null}>
        <LiveRoom
          liveClassId={broadcastingClass.id}
          title={broadcastingClass.title}
          onClose={() => setBroadcastingClass(null)}
        />
      </Suspense>
    )}
    </>
  );
};

const SettingRow = ({ setting, onSave, isPending }: { setting: any; onSave: (d: { id: string; value: string }) => void; isPending: boolean }) => {
  const [value, setValue] = useState(setting.value);
  const changed = value !== setting.value;
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{setting.label || setting.key}</label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input value={value} onChange={(e) => setValue(e.target.value)}
          className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
        {changed && (
          <button onClick={() => onSave({ id: setting.id, value })} disabled={isPending}
            className="flex items-center gap-1.5 rounded-xl gradient-cta px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50">
            <Save size={14} /> Save
          </button>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
