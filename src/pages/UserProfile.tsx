import { useEffect, useRef, useState } from "react";
import { ArrowLeft, User as UserIcon, Mail, Save, LogOut, Loader2, Check, Camera, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Link, useNavigate } from "@/lib/router-compat";


const UserProfile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resolveAvatar = async (u: any) => {
    const path = u?.user_metadata?.avatar_path as string | undefined;
    const externalUrl = u?.user_metadata?.avatar_url as string | undefined;
    if (path) {
      const { data } = await supabase.storage.from("avatars").createSignedUrl(path, 60 * 60 * 24 * 7);
      if (data?.signedUrl) {
        setAvatarUrl(data.signedUrl);
        return;
      }
    }
    setAvatarUrl(externalUrl || null);
  };

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      if (!session?.user) {
        navigate("/auth");
        return;
      }
      setUser(session.user);
      setDisplayName(session.user.user_metadata?.display_name || session.user.user_metadata?.full_name || "");
      void resolveAvatar(session.user);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!mounted) return;
      if (!session?.user) navigate("/auth");
      else {
        setUser(session.user);
        void resolveAvatar(session.user);
      }
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, [navigate]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5MB");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file");
      return;
    }
    setUploadingAvatar(true);
    setError(null);
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user.id}/avatar-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, {
      cacheControl: "3600",
      upsert: true,
      contentType: file.type,
    });
    if (upErr) {
      setError(upErr.message);
      setUploadingAvatar(false);
      return;
    }
    // Remove old avatar file if exists
    const oldPath = user.user_metadata?.avatar_path as string | undefined;
    if (oldPath && oldPath !== path) {
      void supabase.storage.from("avatars").remove([oldPath]);
    }
    const { data: updated, error: updErr } = await supabase.auth.updateUser({
      data: { avatar_path: path },
    });
    if (updErr) {
      setError(updErr.message);
    } else if (updated.user) {
      setUser(updated.user);
      await resolveAvatar(updated.user);
    }
    setUploadingAvatar(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAvatarRemove = async () => {
    if (!user) return;
    setUploadingAvatar(true);
    setError(null);
    const oldPath = user.user_metadata?.avatar_path as string | undefined;
    if (oldPath) {
      void supabase.storage.from("avatars").remove([oldPath]);
    }
    const { data: updated, error: updErr } = await supabase.auth.updateUser({
      data: { avatar_path: null, avatar_url: null },
    });
    if (updErr) setError(updErr.message);
    else if (updated.user) {
      setUser(updated.user);
      setAvatarUrl(null);
    }
    setUploadingAvatar(false);
  };


  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    const { error } = await supabase.auth.updateUser({
      data: { display_name: displayName, full_name: displayName },
    });
    setSaving(false);
    if (error) setError(error.message);
    else {
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  const initial = (displayName || user?.email || "?").charAt(0).toUpperCase();


  return (
    <div className="min-h-screen bg-[#0a0a0a] text-foreground">
      {/* Luxury gradient backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 h-[400px] w-[400px] rounded-full bg-white/5 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-2xl px-5 py-8 sm:py-12">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={16} />
            Back
          </Link>
          <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-muted-foreground">
            Account
          </span>
        </div>

        {/* Hero card */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-8 sm:p-10 backdrop-blur-xl shadow-[0_24px_60px_-12px_rgba(0,0,0,0.6)]">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            <div className="relative group">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="h-24 w-24 rounded-2xl border border-white/15 bg-gradient-to-br from-primary/30 to-primary/5 flex items-center justify-center overflow-hidden shadow-[0_12px_40px_-8px_rgba(0,0,0,0.6)] relative"
                aria-label="Change profile photo"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-3xl font-display font-bold text-primary">{initial}</span>
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity">
                  {uploadingAvatar ? (
                    <Loader2 size={20} className="text-white animate-spin" />
                  ) : (
                    <Camera size={20} className="text-white" />
                  )}
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
              <div className="absolute -bottom-1.5 -right-1.5 h-6 w-6 rounded-full bg-emerald-500 border-2 border-[#0a0a0a]" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {displayName || "Member"}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground truncate">{user?.email}</p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium tracking-wider uppercase text-foreground/80">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Verified Member
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-1.5 text-[11px] font-medium tracking-wider uppercase text-foreground/90 transition-colors disabled:opacity-60"
                >
                  {uploadingAvatar ? <Loader2 size={12} className="animate-spin" /> : <Camera size={12} />}
                  {uploadingAvatar ? "Uploading" : avatarUrl ? "Change Photo" : "Upload Photo"}
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={handleAvatarRemove}
                    disabled={uploadingAvatar}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-transparent hover:bg-red-500/10 hover:border-red-500/30 px-3 py-1.5 text-[11px] font-medium tracking-wider uppercase text-foreground/70 hover:text-red-400 transition-colors disabled:opacity-60"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* Settings */}
        <div className="mt-6 rounded-3xl border border-white/10 bg-[#111]/60 backdrop-blur-xl overflow-hidden">
          <div className="px-7 py-5 border-b border-white/5">
            <h2 className="font-display text-lg font-semibold">Basic Settings</h2>
            <p className="mt-1 text-xs text-muted-foreground">Update your personal information</p>
          </div>

          <div className="p-7 space-y-5">
            <div>
              <label className="flex items-center gap-2 text-[11px] font-medium tracking-wider uppercase text-muted-foreground mb-2">
                <UserIcon size={12} /> Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-[15px] text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-[11px] font-medium tracking-wider uppercase text-muted-foreground mb-2">
                <Mail size={12} /> Email Address
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full rounded-xl border border-white/5 bg-black/20 px-4 py-3 text-[15px] text-foreground/60 cursor-not-allowed"
              />
              <p className="mt-1.5 text-[11px] text-muted-foreground/70">Email cannot be changed</p>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-white to-white/90 px-5 py-3.5 text-[14px] font-semibold text-black hover:shadow-[0_12px_32px_-8px_rgba(255,255,255,0.3)] transition-all disabled:opacity-60"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : saved ? <Check size={16} /> : <Save size={16} />}
              {saving ? "Saving..." : saved ? "Saved" : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Danger zone */}
        <div className="mt-6 rounded-3xl border border-white/10 bg-[#111]/60 backdrop-blur-xl overflow-hidden">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-between px-7 py-5 hover:bg-red-500/5 transition-colors group"
          >
            <div className="text-left">
              <p className="font-display text-base font-semibold text-foreground group-hover:text-red-400 transition-colors">Sign Out</p>
              <p className="mt-0.5 text-xs text-muted-foreground">End your current session</p>
            </div>
            <LogOut size={18} className="text-red-400/70 group-hover:text-red-400 transition-colors" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
