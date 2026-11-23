import { useState, useEffect, useRef } from "react";
import { Menu, X, User, LogOut, ChevronDown, Crown, UserCircle, Users } from "lucide-react";
import { Link, useNavigate, useLocation } from "@/lib/router-compat";
import { Link as RouterLink } from "@tanstack/react-router";
import { communityAuthDestination } from "@/lib/auth-destination";
import logoAsset from "@/assets/influenix-logo.jpg.asset.json";

const navLinks = [
  { label: "Home", href: "#home", icon: null },
  { label: "Courses", href: "#courses", icon: null },
  { label: "Community", href: "/community", icon: Users },
  { label: "Tools", href: "#products", icon: null },
  { label: "Downloader", href: "/downloader", icon: null },
  { label: "Support", href: "#contact", icon: null },
];

const Navbar = () => {
  const location = useLocation();
  const authDestination = communityAuthDestination(location.pathname);
  const authSearch = authDestination ? { redirect: authDestination } : {};
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 10);
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    let subscription: { unsubscribe: () => void } | undefined;

    const loadAuthState = async () => {
      const { supabase } = await import("@/integrations/supabase/client");
      if (!isMounted) return;

    const checkAdmin = async (userId: string) => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
      if (isMounted) setIsAdmin(!!data?.some((r) => r.role === "admin"));
    };
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setUser(session?.user || null);
      if (session?.user) checkAdmin(session.user.id);
      else setIsAdmin(false);
    });
    subscription = data.subscription;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!isMounted) return;
      setUser(session?.user || null);
      if (session?.user) checkAdmin(session.user.id);
    });

    };

    const start = () => void loadAuthState();
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const usingIdle = Boolean(idleWindow.requestIdleCallback);
    const idleId = idleWindow.requestIdleCallback
      ? idleWindow.requestIdleCallback(start, { timeout: 1200 })
      : globalThis.setTimeout(start, 400);

    return () => {
      isMounted = false;
      if (usingIdle) idleWindow.cancelIdleCallback?.(idleId as number);
      else globalThis.clearTimeout(idleId);
      subscription?.unsubscribe();
    };
  }, []);

  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    const { supabase } = await import("@/integrations/supabase/client");
    await supabase.auth.signOut();
    setDropdownOpen(false);
    setIsOpen(false);
    navigate("/");
  };

  const scrollTo = (href: string) => {
    setIsOpen(false);
    if (href.startsWith("/")) {
      navigate(href);
      return;
    }
    
    const isHomePage = window.location.pathname === "/";
    const id = href.startsWith("#") ? href.slice(1) : href;
    window.dispatchEvent(new CustomEvent("homepage:reveal-section", { detail: id }));
    const element = document.querySelector(href);
    
    if (isHomePage && element) {
      requestAnimationFrame(() => element.scrollIntoView({ behavior: "smooth", block: "start" }));
    } else {
      navigate("/");
      // Wait for navigation to complete before scrolling
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("homepage:reveal-section", { detail: id }));
        const targetElement = document.querySelector(href);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "glass border-b border-border" : "glass border-b border-transparent"} py-4`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 sm:px-8">
        <button onClick={() => scrollTo("#home")} className="flex items-center gap-2.5 text-left group">
          <img src={logoAsset.url} alt="INFLUENIX" className="h-7 w-7 rounded-full border border-border object-cover transition-transform group-hover:scale-105" />
          <span className="font-display text-xl font-bold tracking-tight text-foreground transition-all leading-none">
            INFLUENI<span className="text-primary">X</span>
          </span>
        </button>

        <div className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <button
              key={link.href}
              onClick={() => scrollTo(link.href)}
              className="flex items-center gap-1.5 text-[14px] font-medium text-foreground/70 transition-colors hover:text-foreground"
            >
              {link.icon && <link.icon size={14} className="text-primary" />}
              {link.label}
            </button>
          ))}
          <div className="h-4 w-[1px] bg-border mx-1" />
          {user ? (
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2.5 group"
              >
                <div className="h-9 w-9 rounded-full border border-border bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center overflow-hidden">
                  {user.user_metadata?.avatar_url ? (
                    <img src={user.user_metadata.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <User size={16} className="text-primary" />
                  )}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-[13px] font-semibold text-foreground leading-none">{user.user_metadata?.display_name || user.email?.split("@")[0] || "Member"}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-none">{isAdmin ? "Admin" : "Member"}</p>
                </div>
                <ChevronDown size={14} className={`text-muted-foreground transition-transform duration-300 ${dropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-3 w-56 rounded-2xl border border-border bg-popover shadow-elevated shadow-card overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-5 py-4 border-b border-border">
                    <p className="text-[12px] text-muted-foreground uppercase tracking-wider">Account</p>
                  </div>
                  <div className="p-2">
                    <Link
                      to={isAdmin ? "/admin/dashboard" : "/dashboard"}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-foreground/80 hover:bg-card hover:text-foreground transition-colors"
                    >
                      <Crown size={15} className="text-primary" />
                      {isAdmin ? "Admin Console" : "Dashboard"}
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-foreground/80 hover:bg-card hover:text-foreground transition-colors"
                    >
                      <UserCircle size={15} className="text-primary" />
                      Profile & Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-foreground/80 hover:bg-card hover:text-red-400 transition-colors text-left"
                    >
                      <LogOut size={15} className="text-red-400/70" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <RouterLink to="/auth" search={authSearch} className="px-5 py-2 text-[14px] font-medium text-primary-foreground bg-primary rounded-full hover:bg-foreground/90 transition-all shadow-md hover:shadow-lg">
              Log in
            </RouterLink>
          )}
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-foreground lg:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 border-t border-border bg-popover backdrop-blur-sm lg:hidden shadow-elevated">
          <div className="flex flex-col px-6 py-8 gap-6">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href)}
                className="flex items-center gap-2.5 text-left text-lg font-medium text-foreground/80 transition-colors hover:text-foreground"
              >
                {link.icon && <link.icon size={17} className="text-primary" />}
                {link.label}
              </button>
            ))}
            <div className="h-[1px] w-full bg-border my-2" />
            {user ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 mb-1">
                  <div className="h-10 w-10 rounded-full border border-border bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center overflow-hidden">
                    {user.user_metadata?.avatar_url ? (
                      <img src={user.user_metadata.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                    ) : (
                      <User size={18} className="text-primary" />
                    )}
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-foreground">{user.user_metadata?.display_name || user.email?.split("@")[0] || "Member"}</p>
                    <p className="text-[11px] text-muted-foreground">{isAdmin ? "Administrator" : "Member"}</p>
                  </div>
                </div>
                <Link
                  to={isAdmin ? "/admin/dashboard" : "/dashboard"}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-[14px] font-medium text-foreground/80 hover:bg-card hover:text-foreground transition-colors"
                >
                  <Crown size={16} className="text-primary" />
                  {isAdmin ? "Admin Console" : "Dashboard"}
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-[14px] font-medium text-foreground/80 hover:bg-card hover:text-foreground transition-colors"
                >
                  <UserCircle size={16} className="text-primary" />
                  Profile & Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-[14px] font-medium text-foreground/80 hover:bg-card hover:text-red-400 transition-colors text-left"
                >
                  <LogOut size={16} className="text-red-400/70" />
                  Sign Out
                </button>
              </div>
            ) : (
              <RouterLink to="/auth" search={authSearch} className="w-full bg-primary px-6 py-4 rounded-xl text-center text-base font-medium text-primary-foreground shadow-md">
                Log in
              </RouterLink>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;


