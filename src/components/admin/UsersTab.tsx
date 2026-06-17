import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ShieldCheck, ShieldOff, UserPlus, Mail, GraduationCap, Loader2, Search, Trash2, ChevronDown, ChevronUp, Smartphone, Ban, Unlock } from "lucide-react";

interface UserRow {
  user_id: string;
  email: string;
  created_at: string;
  is_admin: boolean;
  enrollment_count: number;
}

export default function UsersTab({ courses }: { courses: any[] }) {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const { data: users, isLoading } = useQuery<UserRow[]>({
    queryKey: ["admin_users"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_list_users");
      if (error) throw error;
      return (data as UserRow[]) || [];
    },
  });

  const setAdmin = useMutation({
    mutationFn: async ({ id, make }: { id: string; make: boolean }) => {
      const { error } = await supabase.rpc("admin_set_admin_role", { target_user: id, make_admin: make });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_users"] }); toast.success("Role updated"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const enroll = useMutation({
    mutationFn: async ({ user_id, course_id }: { user_id: string; course_id: string }) => {
      const { error } = await supabase.rpc("admin_enroll_user", { target_user: user_id, target_course: course_id });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_users"] }); qc.invalidateQueries({ queryKey: ["admin_user_enrollments"] }); toast.success("Enrolled ✅"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const unenroll = useMutation({
    mutationFn: async ({ user_id, course_id }: { user_id: string; course_id: string }) => {
      const { error } = await supabase.rpc("admin_unenroll_user", { target_user: user_id, target_course: course_id });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_users"] }); qc.invalidateQueries({ queryKey: ["admin_user_enrollments"] }); toast.success("Unenrolled"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const resetDevice = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc("admin_reset_device", { target_user: id });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_device"] }); toast.success("Device reset"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const unban = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc("admin_unban_user", { target_user: id, reset_device: true });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_ban"] }); qc.invalidateQueries({ queryKey: ["admin_device"] }); toast.success("User unbanned"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = (users || []).filter((u) => u.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-6">
        <h2 className="font-display text-2xl font-extrabold text-foreground">Users ({users?.length || 0})</h2>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email..."
            className="w-full rounded-full border border-border bg-card pl-9 pr-4 py-2.5 text-sm outline-none focus:border-primary"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-border bg-card py-16 text-center">
          <Loader2 size={24} className="mx-auto animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card py-16 text-center text-muted-foreground">
          No users found.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((u) => (
            <UserCard
              key={u.user_id}
              user={u}
              courses={courses}
              expanded={expanded === u.user_id}
              onToggle={() => setExpanded(expanded === u.user_id ? null : u.user_id)}
              onAdminToggle={(make) => setAdmin.mutate({ id: u.user_id, make })}
              onEnroll={(course_id) => enroll.mutate({ user_id: u.user_id, course_id })}
              onUnenroll={(course_id) => unenroll.mutate({ user_id: u.user_id, course_id })}
              onResetDevice={() => resetDevice.mutate(u.user_id)}
              onUnban={() => unban.mutate(u.user_id)}
              isUpdating={setAdmin.isPending || enroll.isPending || unenroll.isPending || resetDevice.isPending || unban.isPending}
            />
          ))}
        </div>
      )}
    </>
  );
}

function UserCard({
  user, courses, expanded, onToggle, onAdminToggle, onEnroll, onUnenroll, onResetDevice, onUnban, isUpdating,
}: {
  user: UserRow;
  courses: any[];
  expanded: boolean;
  onToggle: () => void;
  onAdminToggle: (make: boolean) => void;
  onEnroll: (course_id: string) => void;
  onUnenroll: (course_id: string) => void;
  onResetDevice: () => void;
  onUnban: () => void;
  isUpdating: boolean;
}) {
  const { data: enrollments } = useQuery({
    queryKey: ["admin_user_enrollments", user.user_id],
    enabled: expanded,
    queryFn: async () => {
      const { data } = await supabase
        .from("enrollments")
        .select("course_id, enrolled_at, courses(title)")
        .eq("user_id", user.user_id);
      return data || [];
    },
  });

  const { data: device } = useQuery({
    queryKey: ["admin_device", user.user_id],
    enabled: expanded,
    queryFn: async () => {
      const { data } = await supabase
        .from("user_devices")
        .select("device_fingerprint, user_agent, locked_at, ip_address")
        .eq("user_id", user.user_id)
        .maybeSingle();
      return data;
    },
  });

  const { data: ban } = useQuery({
    queryKey: ["admin_ban", user.user_id],
    enabled: expanded,
    queryFn: async () => {
      const { data } = await supabase
        .from("banned_users")
        .select("reason, banned_at")
        .eq("user_id", user.user_id)
        .maybeSingle();
      return data;
    },
  });
  const enrolledIds = new Set((enrollments || []).map((e: any) => e.course_id));
  const [pickCourse, setPickCourse] = useState("");

  return (
    <div className="rounded-2xl border border-border bg-card shadow-card overflow-hidden">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold">
            {user.email.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-foreground truncate">{user.email}</span>
              {user.is_admin && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[10px] font-bold">
                  <ShieldCheck size={10} /> ADMIN
                </span>
              )}
              {ban && (
                <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 text-destructive px-2 py-0.5 text-[10px] font-bold">
                  <Ban size={10} /> BANNED
                </span>
              )}
              {device && !ban && (
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary text-muted-foreground px-2 py-0.5 text-[10px] font-bold">
                  <Smartphone size={10} /> LOCKED
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              <GraduationCap size={11} className="inline mr-1" />
              {user.enrollment_count} course{user.enrollment_count === 1 ? "" : "s"} •
              Joined {new Date(user.created_at).toLocaleDateString("en-IN")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {user.is_admin ? (
            <button
              onClick={() => { if (confirm("Revoke admin from " + user.email + "?")) onAdminToggle(false); }}
              disabled={isUpdating}
              className="inline-flex items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/5 px-3 py-1.5 text-xs font-bold text-destructive hover:bg-destructive/10 transition disabled:opacity-50"
            >
              <ShieldOff size={12} /> Revoke
            </button>
          ) : (
            <button
              onClick={() => onAdminToggle(true)}
              disabled={isUpdating}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-3 py-1.5 text-xs font-bold hover:bg-primary/20 transition disabled:opacity-50"
            >
              <ShieldCheck size={12} /> Make Admin
            </button>
          )}
          <button
            onClick={onToggle}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-bold text-foreground hover:bg-secondary transition"
          >
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            Manage
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border bg-background/50 p-5">
          <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground mb-3 flex items-center gap-1.5">
            <GraduationCap size={12} /> Enrolled Courses
          </h4>

          {(enrollments || []).length === 0 ? (
            <p className="text-sm text-muted-foreground mb-4">No courses enrolled yet.</p>
          ) : (
            <div className="space-y-2 mb-4">
              {(enrollments || []).map((e: any) => (
                <div key={e.course_id} className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{e.courses?.title || "Untitled"}</p>
                    <p className="text-xs text-muted-foreground">Since {new Date(e.enrolled_at).toLocaleDateString("en-IN")}</p>
                  </div>
                  <button
                    onClick={() => { if (confirm("Remove this course access?")) onUnenroll(e.course_id); }}
                    className="text-destructive hover:bg-destructive/10 p-1.5 rounded-lg transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={pickCourse}
              onChange={(e) => setPickCourse(e.target.value)}
              className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
            >
              <option value="">-- Pick course to enrol --</option>
              {courses.filter((c) => !enrolledIds.has(c.id)).map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
            <button
              onClick={() => { if (pickCourse) { onEnroll(pickCourse); setPickCourse(""); } }}
              disabled={!pickCourse || isUpdating}
              className="inline-flex items-center justify-center gap-2 rounded-xl gradient-cta px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
            >
              <UserPlus size={14} /> Enrol Now
            </button>
          </div>

          <p className="mt-3 text-xs text-muted-foreground flex items-center gap-1.5">
            <Mail size={11} /> Contact via email: <a href={`mailto:${user.email}`} className="text-primary hover:underline">{user.email}</a>
          </p>

          <div className="mt-5 border-t border-border pt-4">
            <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground mb-3 flex items-center gap-1.5">
              <Smartphone size={12} /> Device & Ban Status
            </h4>
            {ban ? (
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 mb-3">
                <p className="text-sm font-bold text-destructive flex items-center gap-1.5">
                  <Ban size={14} /> Banned: {ban.reason}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Since {new Date(ban.banned_at).toLocaleString("en-IN")}</p>
              </div>
            ) : device ? (
              <div className="rounded-xl border border-border bg-card p-3 mb-3 space-y-1">
                <p className="text-xs text-muted-foreground"><span className="font-bold text-foreground">Locked since:</span> {new Date(device.locked_at).toLocaleString("en-IN")}</p>
                <p className="text-xs text-muted-foreground truncate"><span className="font-bold text-foreground">UA:</span> {device.user_agent || "—"}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground mb-3">No device locked yet (first login pending).</p>
            )}
            <div className="flex flex-wrap gap-2">
              {ban && (
                <button
                  onClick={() => { if (confirm("Unban " + user.email + " and reset device lock?")) onUnban(); }}
                  disabled={isUpdating}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-3 py-1.5 text-xs font-bold hover:bg-primary/20 transition disabled:opacity-50"
                >
                  <Unlock size={12} /> Unban & Reset
                </button>
              )}
              {device && !ban && (
                <button
                  onClick={() => { if (confirm("Reset device lock for " + user.email + "? Next login will lock a new device.")) onResetDevice(); }}
                  disabled={isUpdating}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-bold hover:bg-secondary transition disabled:opacity-50"
                >
                  <Smartphone size={12} /> Reset Device
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
