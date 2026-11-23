import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate, Link } from "@/lib/router-compat";
import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import logoAsset from "@/assets/influenix-logo.jpg.asset.json";
import { verifyDeviceLock, deviceErrorMessage, getDeviceFingerprint } from "@/lib/deviceLock";
import { communityAuthDestination } from "@/lib/auth-destination";
import { useServerFn } from "@tanstack/react-start";
import { isNetworkFetchError, serverAuthFallback } from "@/lib/auth.functions";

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
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const runServerAuth = useServerFn(serverAuthFallback);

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

    const finishNavigation = async (hasEnrollments: boolean) => {
      toast.success(isSignup ? "Account created!" : "Welcome back!");
      const destination = communityAuthDestination(returnTo);
      if (destination) {
        await navigate(destination);
        return;
      }
      navigate(hasEnrollments ? "/dashboard" : "/");
    };

    try {
      const trimmedEmail = email.trim();
      const trimmedName = name.trim();
      let authError: { message: string } | null = null;

      if (isSignup) {
        const { data: signUpData, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: { data: { full_name: trimmedName } },
        });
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

        // Fallback through same-origin server function when ISP/in-app browser blocks direct auth fetch.
        const fallback = await runServerAuth({
          data: {
            mode: isSignup ? "signup" : "login",
            email: trimmedEmail,
            password,
            name: trimmedName,
            deviceFingerprint: getDeviceFingerprint(),
            userAgent: navigator.userAgent.slice(0, 500),
          },
        });
        if (!fallback.ok) {
          if (fallback.isAdmin) {
            toast.error(fallback.error);
            navigate("/admin");
            return;
          }
          if (fallback.deviceCheck) {
            toast.error(deviceErrorMessage(fallback.deviceCheck.reason, fallback.deviceCheck.attempts_left));
            return;
          }
          toast.error(fallback.error);
          return;
        }
        await supabase.auth.setSession({
          access_token: fallback.accessToken,
          refresh_token: fallback.refreshToken,
        });
        await finishNavigation(fallback.hasEnrollments);
        return;
      }

      // Admin accounts must sign in only via /admin.
      const { data: u } = await supabase.auth.getUser();
      if (u.user) {
        const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
        if (roles?.some((r) => r.role === "admin")) {
          await supabase.auth.signOut();
          toast.error("Admin account yahan login nahi hoga. /admin page se login karein.");
          navigate("/admin");
          return;
        }
      }

      const check = await verifyDeviceLock();
      if (!check.ok) {
        await supabase.auth.signOut();
        toast.error(deviceErrorMessage(check.reason, check.attempts_left));
        return;
      }

      let hasEnrollments = false;
      if (u.user?.id) {
        const { count } = await supabase
          .from("enrollments")
          .select("course_id", { count: "exact", head: true })
          .eq("user_id", u.user.id);
        hasEnrollments = (count ?? 0) > 0;
      }
      await finishNavigation(hasEnrollments);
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
    <div className="min-h-[100dvh] bg-background font-sans text-foreground">
      <header className="border-b border-border px-5 sm:px-8">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5 text-base font-semibold">
            <img src={logoAsset.url} alt="" className="h-8 w-8 rounded-md object-cover" />
            INFLUENIX
          </Link>
          <Link to={returnTo === "/community" ? "/community" : "/"} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft size={16} /> Back
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-sm px-5 py-12 sm:py-20">
        <div className="mb-8 text-left">
          <h1 className="font-sans text-2xl font-semibold text-foreground">{isSignup ? "Create account" : "Log in"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{isSignup ? "Join INFLUENIX." : "Welcome back to INFLUENIX."}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          {isSignup && (
            <div>
              <label htmlFor="auth-name" className="text-sm font-medium text-foreground">Full name</label>
              <input id="auth-name" type="text" value={name} onChange={(e) => setName(e.target.value.slice(0, MAX_NAME))} required
                className="mt-2 h-12 w-full rounded-md border border-input bg-card px-3 text-base text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary" autoComplete="name" />
            </div>
          )}
          <div>
            <label htmlFor="auth-email" className="text-sm font-medium text-foreground">Email</label>
            <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value.slice(0, MAX_EMAIL))} required
              className="mt-2 h-12 w-full rounded-md border border-input bg-card px-3 text-base text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary" autoComplete="email" />
          </div>
          <div>
            <label htmlFor="auth-password" className="text-sm font-medium text-foreground">Password</label>
            <div className="relative mt-2">
              <input id="auth-password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value.slice(0, MAX_PASSWORD))} required minLength={MIN_PASSWORD}
                className="h-12 w-full rounded-md border border-input bg-card pl-3 pr-12 text-base text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary" autoComplete={isSignup ? "new-password" : "current-password"} />
              <Button type="button" variant="ghost" size="icon" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((shown) => !shown)} className="absolute right-1.5 top-1.5 text-muted-foreground">
                {showPassword ? <EyeOff /> : <Eye />}
              </Button>
            </div>
            {isSignup && <p className="mt-2 text-xs text-muted-foreground">At least 8 characters</p>}
          </div>
          <Button type="submit" disabled={loading} className="h-12 w-full text-sm font-semibold">
            {loading && <Loader2 className="animate-spin" />}
            {loading ? "Please wait..." : isSignup ? "Create account" : "Log in"}
          </Button>
        </form>
        <p className="mt-6 flex flex-wrap items-center justify-center gap-1 text-sm text-muted-foreground">
          {isSignup ? "Already have an account?" : "Don't have an account?"}
          <Button type="button" variant="link" onClick={() => { setIsSignup(!isSignup); setShowPassword(false); }} className="h-auto p-0 font-medium">
            {isSignup ? "Log in" : "Sign up"}
          </Button>
        </p>
      </main>
    </div>
  );
};

export default UserAuth;
