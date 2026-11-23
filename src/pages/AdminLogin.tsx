import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@/lib/router-compat";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { isNetworkFetchError, serverAdminAuthFallback } from "@/lib/auth.functions";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const navigate = useNavigate();
  const runServerAdminAuth = useServerFn(serverAdminAuthFallback);

  const ADMIN_EMAILS = ["xbhishekh@gmail.com", "just4abhii@gmail.com", "workparsnoluse@gmail.com", "zyrofit.my@gmail.com"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const trimmedEmail = email.trim();
      let authError: { message: string } | null = null;

      if (isSignup) {
        const { data: signUpData, error } = await supabase.auth.signUp({ email: trimmedEmail, password });
        if (error) {
          authError = error;
        } else if (!signUpData.session) {
          const { error: loginError } = await supabase.auth.signInWithPassword({ email: trimmedEmail, password });
          if (loginError) authError = loginError;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: trimmedEmail, password });
        if (error) authError = error;
      }

      if (authError) {
        if (!isNetworkFetchError(authError)) {
          toast.error(authError.message);
          return;
        }
        const fallback = await runServerAdminAuth({
          data: { mode: isSignup ? "signup" : "login", email: trimmedEmail, password },
        });
        if (!fallback.ok) {
          toast.error(fallback.error);
          return;
        }
        await supabase.auth.setSession({
          access_token: fallback.accessToken,
          refresh_token: fallback.refreshToken,
        });
        toast.success("Welcome back, Admin!");
        navigate("/admin/dashboard");
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { toast.error("Login failed"); return; }

      // Auto-assign admin for allowed owner emails.
      if (user.email && ADMIN_EMAILS.includes(user.email)) {
        const { error: roleError } = await supabase
          .from("user_roles")
          .insert({ user_id: user.id, role: "admin" });
        if (roleError && roleError.code !== "23505") {
          toast.error(roleError.message);
          return;
        }
      }

      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      if (!roles?.some((r) => r.role === "admin")) {
        toast.error("You don't have admin access.");
        await supabase.auth.signOut();
        return;
      }
      toast.success("Welcome back, Admin!");
      navigate("/admin/dashboard");
    } catch (caught) {
      toast.error(
        isNetworkFetchError(caught)
          ? "Connection error. Please check your internet or open influenix.site in Chrome and try again."
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-5">
      <div className="w-full max-w-md border border-border bg-card p-10">
        <div className="mb-10">
          <p className="text-[11px] font-medium tracking-[0.3em] uppercase text-primary/70 mb-3">— Administration</p>
          <h1 className="font-display text-3xl text-foreground">{isSignup ? "Admin Signup" : "Admin Login"}</h1>
          <p className="text-sm text-muted-foreground mt-2">INFLUENIX Dashboard</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-[11px] font-medium tracking-[0.15em] uppercase text-muted-foreground">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="mt-2 w-full border border-border bg-secondary px-4 py-3 text-sm text-foreground outline-none focus:border-primary transition-colors"
              placeholder="admin@influenix.site" />
          </div>
          <div>
            <label className="text-[11px] font-medium tracking-[0.15em] uppercase text-muted-foreground">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
              className="mt-2 w-full border border-border bg-secondary px-4 py-3 text-sm text-foreground outline-none focus:border-primary transition-colors"
              placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-primary py-3.5 text-[13px] font-semibold tracking-wide text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50">
            {loading ? "Please wait..." : isSignup ? "Create Account & Login" : "Login to Dashboard"}
          </button>
        </form>
        <button onClick={() => setIsSignup(!isSignup)} className="mt-5 w-full text-center text-sm text-muted-foreground hover:text-primary transition-colors">
          {isSignup ? "Already have an account? Login" : "Don't have an account? Sign Up"}
        </button>
      </div>
    </div>
  );
};

export default AdminLogin;
