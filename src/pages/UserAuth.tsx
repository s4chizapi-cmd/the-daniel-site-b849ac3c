import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate, Link } from "@/lib/router-compat";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { verifyDeviceLock, deviceErrorMessage } from "@/lib/deviceLock";
import { communityAuthDestination } from "@/lib/auth-destination";

const MAX_NAME = 100;
const MAX_EMAIL = 255;
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 72;

const UserAuth = ({ returnTo }: { returnTo: string | undefined }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const navigate = useNavigate();

  const validate = (): string | null => {
    const trimmedEmail = email.trim();
    const trimmedName = name.trim();
    if (isSignup) {
      if (!trimmedName || trimmedName.length < 2) return "Name must be at least 2 characters.";
      if (trimmedName.length > MAX_NAME) return `Name must be under ${MAX_NAME} characters.`;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) return "Enter a valid email address.";
    if (trimmedEmail.length > MAX_EMAIL) return `Email must be under ${MAX_EMAIL} characters.`;
    if (password.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters.`;
    if (password.length > MAX_PASSWORD) return `Password must be under ${MAX_PASSWORD} characters.`;
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { toast.error(err); return; }
    setLoading(true);
    if (isSignup) {
      const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim() } } });
      if (error) { toast.error(error.message); setLoading(false); return; }
      const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (loginError) { toast.error(loginError.message); setLoading(false); return; }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) { toast.error(error.message); setLoading(false); return; }
    }

    // Admin accounts must sign in only via /admin.
    {
      const { data: u } = await supabase.auth.getUser();
      if (u.user) {
        const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
        if (roles?.some((r) => r.role === "admin")) {
          await supabase.auth.signOut();
          toast.error("Admin account yahan login nahi hoga. /admin page se login karein.");
          setLoading(false);
          navigate("/admin");
          return;
        }
      }
    }

    const check = await verifyDeviceLock();
    if (!check.ok) {
      await supabase.auth.signOut();
      toast.error(deviceErrorMessage(check.reason, check.attempts_left));
      setLoading(false);
      return;
    }

    toast.success(isSignup ? "Account created!" : "Welcome back!");

    // Both login and signup return community visitors after all existing checks.
    const destination = communityAuthDestination(returnTo);
    if (destination) {
      await navigate(destination);
      setLoading(false);
      return;
    }

    // If user has any enrolled courses, send them straight to dashboard.
    try {
      const { data: sess } = await supabase.auth.getUser();
      const uid = sess.user?.id;
      if (uid) {
        const { count } = await supabase
          .from("enrollments")
          .select("course_id", { count: "exact", head: true })
          .eq("user_id", uid);
        navigate((count ?? 0) > 0 ? "/dashboard" : "/");
      } else {
        navigate("/");
      }
    } catch {
      navigate("/");
    }
    setLoading(false);

  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-lg">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft size={16} /> Back
        </Link>
        <div className="mb-6 text-center">
          <p className="text-sm font-semibold text-primary mb-2">INFLUENIX</p>
          <h1 className="font-sans text-2xl font-bold text-foreground">{isSignup ? "Create account" : "Welcome back"}</h1>
          <p className="text-sm text-muted-foreground mt-1">{isSignup ? "Sign up to start learning" : "Login to your account"}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div>
              <label htmlFor="auth-name" className="text-sm font-medium text-foreground">Full name</label>
              <input id="auth-name" type="text" value={name} onChange={(e) => setName(e.target.value.slice(0, MAX_NAME))} required
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-3 text-base text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition" placeholder="Your name" autoComplete="name" />
            </div>
          )}
          <div>
            <label htmlFor="auth-email" className="text-sm font-medium text-foreground">Email</label>
            <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value.slice(0, MAX_EMAIL))} required
              className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-3 text-base text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition" placeholder="you@example.com" autoComplete="email" />
          </div>
          <div>
            <label htmlFor="auth-password" className="text-sm font-medium text-foreground">Password</label>
            <input id="auth-password" type="password" value={password} onChange={(e) => setPassword(e.target.value.slice(0, MAX_PASSWORD))} required minLength={MIN_PASSWORD}
              className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-3 text-base text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition" placeholder="Enter password" autoComplete={isSignup ? "new-password" : "current-password"} />
            {isSignup && <p className="mt-1 text-xs text-muted-foreground">Minimum {MIN_PASSWORD} characters</p>}
          </div>
          <button type="submit" disabled={loading}
            className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50">
            {loading ? "Please wait..." : isSignup ? "Create account" : "Login"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          {isSignup ? "Already have an account? " : "Don't have an account? "}
          <button type="button" onClick={() => setIsSignup(!isSignup)} className="font-semibold text-primary hover:underline">
            {isSignup ? "Login" : "Sign up"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default UserAuth;
