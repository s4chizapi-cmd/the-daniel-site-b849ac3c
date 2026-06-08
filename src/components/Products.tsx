import { useEffect, useState } from "react";
import { BarChart3, Zap, ExternalLink, Check, ShieldCheck, Cpu, Instagram, Send, Youtube, Bot, TrendingUp, Lock } from "lucide-react";
import RazorpayButton from "./RazorpayButton";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@/lib/router-compat";

const HENRY_TG_URL = "https://t.me/HenryMiller08";
const IE_MONTHLY_BTN = "pl_Sz8RbyN6FYQH5b";
const IE_LIFETIME_BTN = "pl_Sz8TRyjdjQHfbn";

const tools = [
  {
    id: "ig-editor",
    title: "Instagram Insight Editor",
    subtitle: "Pro Dashboard Editor",
    icon: Instagram,
    description: "The best tool for creating high-quality Instagram analytics screenshots. Edit video views, likes, shares, and profile insights easily.",
    price: "FROM $15",
    cta_text: "Get Access",
    link: "https://t.me/HenryMiller08",
    demo_text: "Watch IG Demo",
    demo_link: "https://t.me/whopcampaign/484",
    features: ["Edit Reel Analytics", "Profile View Editor", "Reach & Shares Control", "High-Quality Exports"],
    plans: [
      { id: "ig_monthly", label: "Monthly", price: "$15 / mo", buttonId: IE_MONTHLY_BTN },
      { id: "ig_lifetime", label: "Lifetime", price: "$50 once", badge: "BEST VALUE", buttonId: IE_LIFETIME_BTN },
    ],
  },
  {
    id: "tt-editor",
    title: "TikTok Insight Editor",
    subtitle: "Advanced Analytics Editor",
    icon: Send,
    description: "Control your TikTok growth story. Edit video performance metrics, audience data, and followers growth charts for your presentations.",
    price: "FROM $15",
    cta_text: "Get Access",
    link: "https://t.me/HenryMiller08",
    demo_text: "Watch TikTok Demo",
    demo_link: "https://t.me/whopcampaign/486",
    features: ["Retention Graph Editor", "Viral Metric Editor", "Profile Reach Control", "Multi-Platform Sync"],
    plans: [
      { id: "tt_monthly", label: "Monthly", price: "$15 / mo", buttonId: IE_MONTHLY_BTN },
      { id: "tt_lifetime", label: "Lifetime", price: "$50 once", badge: "BEST VALUE", buttonId: IE_LIFETIME_BTN },
    ],
  },
  {
    id: "organicsmm",
    title: "OrganicSMM Botting",
    subtitle: "World's First AI-Organic Panel",
    icon: Bot,
    description: "Organic-way botting with natural delivery patterns that look, feel and behave like real people. 100% safe for your accounts — zero bans, ever.",
    price: "VISIT PANEL",
    cta_text: "Open OrganicSMM",
    link: "https://organicsmm.online/",
    demo_text: "Learn More",
    demo_link: "https://organicsmm.online/",
    features: ["S-Curve Pattern", "±50% Variance", "Peak Hour Boost", "Anti-Detection Timing"],
  },
  {
    id: "boostly-pro",
    title: "Boostly Pro",
    subtitle: "Premium Engagement Engine",
    icon: TrendingUp,
    description: "Organic, undetectable growth across Instagram, YouTube, TikTok & more. S-curve modelling, ±50% variance, peak-hour weighting & LRU provider rotation.",
    price: "FROM $20",
    cta_text: "Visit Boostly Pro",
    link: "https://boostbotting.site/",
    demo_text: "View Pricing",
    demo_link: "https://boostbotting.site/#pricing",
    features: ["S-Curve Modelling", "Peak-Hour Weighting", "Multi-Panel Failover", "Bring Your Own Panel API"],
    plans: [
      {
        id: "boostly_monthly",
        label: "Monthly",
        price: "$20/mo",
        link: "https://boostbotting.site/?plan=boostly_monthly#pricing",
      },
      {
        id: "boostly_lifetime",
        label: "Lifetime",
        price: "$100 once",
        badge: "BEST VALUE",
        link: "https://boostbotting.site/?plan=boostly_lifetime#pricing",
      },
    ],
  },
];


const upcomingTools = [
  {
    id: "whop-clipper",
    title: "Whop Clipper & AI",
    subtitle: "Coming Soon",
    icon: Cpu,
    description: "Automatic video creator for Whop campaigns. Just paste your requirement doc or campaign link, and our AI will create the full video for you instantly.",
    features: ["One-Click Video Creation", "AI Script Generation", "Automatic Editing", "Viral Layouts"],
  },
  {
    id: "ig-automation",
    title: "Instagram Automation",
    subtitle: "Coming Soon",
    icon: BarChart3,
    description: "Full automation for your Instagram growth. Manage posts, stories, and engagement automatically with US-Tier quality systems.",
    features: ["Scheduled Posting", "Auto Engagement", "Smart Growth Engine", "Daily Analytics"],
  },
  {
    id: "yt-automation",
    title: "YouTube Automation",
    subtitle: "Coming Soon",
    icon: Youtube,
    description: "Scale your YouTube channel with our powerful automation tools. Handle everything from research to upload without manual work.",
    features: ["Keyword Research", "Auto Upload", "Title Optimization", "Thumbnail Suggestions"],
  },
];

const Products = () => {
  const navigate = useNavigate();
  const [isAuthed, setIsAuthed] = useState<boolean>(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setIsAuthed(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setIsAuthed(!!session);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Auto-redirect to Henry's Telegram on successful Razorpay payment (Insight Editor flow)
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      try {
        if (typeof e.origin !== "string" || !e.origin.includes("razorpay.com")) return;
        const raw = typeof e.data === "string" ? e.data : JSON.stringify(e.data ?? "");
        const lower = raw.toLowerCase();
        if (
          lower.includes("payment.success") ||
          lower.includes("payment_success") ||
          lower.includes("razorpay_payment_id") ||
          (lower.includes("success") && lower.includes("payment"))
        ) {
          window.location.href = HENRY_TG_URL;
        }
      } catch {}
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <section id="products" className="py-16 px-6 sm:px-10 bg-secondary/30 relative">
      <div className="absolute inset-0 bg-primary/[0.02] pointer-events-none" />

      
      <div className="mx-auto max-w-7xl relative">
        <div className="text-center mb-16">
          <p className="text-[11px] font-bold tracking-[0.5em] uppercase text-primary mb-6">— Excellence in Growth</p>
          <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl text-foreground">
            Growth <span className="text-gradient italic">Tools</span>
          </h2>
          <div className="luxury-line w-32 mx-auto mt-12 opacity-40" />
        </div>

        <div className="grid gap-12 lg:grid-cols-2 mb-20">
          {tools.map((tool, idx) => {
            const IconComp = tool.icon;
            return (
              <div 
                key={tool.id}
                className="group relative flex flex-col p-10 luxury-card h-full bg-card text-foreground"
              >
                <div className="flex items-center gap-6 mb-10">
                  <div className="flex h-16 w-16 items-center justify-center border border-primary/20 bg-primary/5">
                    <IconComp size={28} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display text-3xl text-foreground">{tool.title}</h3>
                    <p className="text-[10px] font-bold text-primary tracking-[0.3em] uppercase">{tool.subtitle}</p>
                  </div>
                </div>

                <p className="text-[15px] text-foreground/80 font-medium leading-relaxed mb-10 h-20 overflow-hidden">
                  {tool.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-12">
                  {tool.features.map((f) => (
                    <div key={f} className="flex items-center gap-3 text-[12px] text-foreground font-semibold tracking-wide uppercase">
                      <Check size={12} className="text-primary/60" />
                      {f}
                    </div>
                  ))}
                </div>

                <div className="pt-10 border-t border-border mt-auto flex flex-col gap-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase tracking-[0.3em] text-muted-foreground mb-1">Access</span>
                      <span className="font-display text-3xl text-foreground">{tool.price}</span>
                    </div>
                    <a href={tool.demo_link} target="_blank" rel="noreferrer"
                      className="flex items-center justify-center gap-2 border border-primary/30 bg-primary/5 px-4 py-3 text-[10px] font-bold tracking-[0.2em] uppercase text-primary whitespace-nowrap"
                    >
                      {tool.demo_text}
                    </a>
                  </div>

                  {"plans" in tool && Array.isArray((tool as any).plans) ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(tool as any).plans.map((plan: any) => (
                        <div
                          key={plan.id}
                          data-plan-id={plan.id}
                          className="relative flex flex-col items-center justify-center gap-2 bg-primary px-4 py-4 text-primary-foreground shadow-xl hover:opacity-95 transition"
                        >
                          {plan.badge ? (
                            <span className="absolute -top-2 right-3 bg-accent text-accent-foreground text-[8px] font-bold tracking-[0.2em] uppercase px-2 py-0.5">
                              {plan.badge}
                            </span>
                          ) : null}
                          <span className="text-[10px] font-bold tracking-[0.2em] uppercase">
                            {plan.label} · {plan.price}
                          </span>
                          {plan.buttonId ? (
                            isAuthed ? (
                              <RazorpayButton buttonId={plan.buttonId} className="flex justify-center" />
                            ) : (
                              <button
                                type="button"
                                onClick={() => navigate("/auth")}
                                className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.15em] uppercase opacity-95 hover:opacity-100"
                              >
                                <Lock size={11} /> Login to Buy
                              </button>
                            )
                          ) : (
                            <a
                              href={plan.link}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 text-[11px] font-semibold opacity-90"
                            >
                              Checkout <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <a href={tool.link} target="_blank" rel="noreferrer"
                      className="flex items-center justify-center gap-2 bg-primary px-4 py-4 text-[10px] font-bold tracking-[0.2em] uppercase text-primary-foreground shadow-xl"
                    >
                      {tool.cta_text} <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* After-purchase onboarding card */}
        <div className="mb-20 luxury-card bg-card text-foreground p-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="flex h-12 w-12 items-center justify-center border border-primary/20 bg-primary/5">
              <ShieldCheck size={20} className="text-primary" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-primary">After Purchase</p>
              <h3 className="font-display text-2xl sm:text-3xl text-foreground">Quick Setup — BYO Panel API</h3>
            </div>
          </div>

          <p className="text-[14px] text-foreground/80 font-medium leading-relaxed mb-8 max-w-3xl">
            Boostly Pro is "bring your own panel" — connect any SMM panel (SMMKings, Peakerr, etc.) with your own API key. We deliver through your existing balance. Follow these 4 steps after checkout:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { n: "01", t: "Sign Up", d: "Create your account in about 20 seconds using the email you used at checkout." },
              { n: "02", t: "Connect Your Panel", d: "Paste your panel's API URL and key in Settings. Set a priority on each panel." },
              { n: "03", t: "Add A Reel", d: "Paste a reel URL. Pick view & engagement targets. Preview the curve before confirming." },
              { n: "04", t: "Walk Away", d: "Boostly handles timing, ratios, and panel failover. Watch it run live in the dashboard." },
            ].map((s) => (
              <div key={s.n} className="border border-border bg-secondary/30 p-6">
                <span className="text-[10px] font-bold tracking-[0.3em] text-primary">{s.n}</span>
                <h4 className="font-display text-lg text-foreground mt-2 mb-2">{s.t}</h4>
                <p className="text-[12px] text-muted-foreground leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <a href="https://boostbotting.site/#features" target="_blank" rel="noreferrer"
              className="flex items-center justify-center gap-2 border border-primary/30 bg-primary/5 px-5 py-3 text-[10px] font-bold tracking-[0.2em] uppercase text-primary">
              Read Full Guide
            </a>
            <a href="https://boostbotting.site/" target="_blank" rel="noreferrer"
              className="flex items-center justify-center gap-2 bg-primary px-5 py-3 text-[10px] font-bold tracking-[0.2em] uppercase text-primary-foreground">
              Open Dashboard <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {/* Coming Soon Section */}
        <div className="text-center mb-16">
          <div className="h-[1px] w-full bg-border mb-16" />
          <h2 className="font-display text-4xl sm:text-5xl text-foreground">
            Coming <span className="text-gradient italic">Soon</span>
          </h2>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {upcomingTools.map((tool, idx) => {
            const IconComp = tool.icon;
            return (
              <div 
                key={tool.id}
                className="group relative p-8 luxury-card bg-card text-foreground"
              >
                <div className="absolute top-6 right-6 px-3 py-1 bg-primary/10 border border-primary/20">
                   <span className="text-[8px] font-bold tracking-[0.2em] uppercase text-primary">Soon</span>
                </div>
                <div className="flex items-center gap-4 mb-8">
                  <div className="flex h-12 w-12 items-center justify-center border border-border bg-border">
                    <IconComp size={20} className="text-muted-foreground" />
                  </div>
                  <h3 className="font-display text-xl text-foreground">{tool.title}</h3>
                </div>
                <p className="text-[13px] text-muted-foreground font-medium leading-relaxed mb-8 h-20 overflow-hidden">
                  {tool.description}
                </p>
                <div className="space-y-3">
                  {tool.features.map((f) => (
                    <div key={f} className="flex items-center gap-3 text-[10px] text-muted-foreground font-bold tracking-widest uppercase">
                      <Zap size={10} />
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Products;
