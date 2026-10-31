import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  ChevronRight,
  ChevronUp,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Phone,
  Rocket,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

const MatrixRain = lazy(() => import("@/components/personal/MatrixRain"));

const LINKEDIN = "https://www.linkedin.com/in/coderrabhi/";

const NAV = [
  { id: "about", label: "About" },
  { id: "ventures", label: "Ventures" },
  { id: "journey", label: "Journey" },
  { id: "credentials", label: "Credentials" },
  { id: "contact", label: "Contact" },
];

const ROLES = ["Founder", "Agency Owner", "AI Growth Strategist", "Product Builder", "B.Tech CSE Student"];

const STATS = [
  { value: 5, suffix: "", label: "Ventures building" },
  { value: 3, suffix: "+", label: "Years in business" },
  { value: 500, suffix: "+", label: "Professional network" },
  { value: 5, suffix: "", label: "Certifications" },
];

const MARQUEE = ["Buildwell Studio", "OrganicSMM", "CoreSkils", "Zyrozo", "AutoClipper", "AI Automation", "Growth Strategy", "Product Building"];

const VENTURES = [
  {
    name: "Buildwell Studio",
    role: "Founder & Agency Owner",
    since: "Oct 2026 — Present",
    place: "Gujarat, India",
    text: "My agency. We help brands launch, automate and scale — products, websites and social growth systems built end to end.",
    tags: ["Agency", "Business Ownership", "Growth Systems"],
    featured: true,
  },
  {
    name: "OrganicSMM",
    role: "Founder · AI Growth Platform",
    since: "Mar 2026 — Present",
    place: "New York, USA",
    text: "Proprietary AI that drives natural engagement and sustainable organic growth for global clients.",
    tags: ["Growth", "AI"],
  },
  {
    name: "CoreSkils",
    role: "Founder & Product Lead",
    since: "Sep 2026 — Present",
    place: "Vadodara, India",
    text: "A creator-first platform where experts publish digital products, courses and live classes.",
    tags: ["EdTech", "Product"],
  },
  {
    name: "Zyrozo",
    role: "Founder",
    since: "Present",
    place: "Remote",
    text: "AI-driven tools for creators and brands — built under the Abhi umbrella.",
    tags: ["AI Products"],
  },
  {
    name: "AutoClipper",
    role: "Builder",
    since: "Present",
    place: "Remote",
    text: "Short-form automation that turns long videos into ready-to-post clips at scale.",
    tags: ["Automation", "Content"],
  },
];

const JOURNEY = [
  { year: "2026", title: "Founded Buildwell Studio", org: "Founder & Agency Owner", kind: "work" },
  { year: "2026", title: "Launched CoreSkils", org: "Founder & Product Lead", kind: "work" },
  { year: "2026", title: "Built OrganicSMM", org: "Founder — AI Growth Platform", kind: "work" },
  { year: "2025", title: "B.Tech, Computer Science", org: "Parul University · 2025 — 2029", kind: "edu" },
  { year: "2023", title: "Started on Whop", org: "Selling digital products · Dec 2023 — Present", kind: "work" },
  { year: "2023", title: "I.Sc, Science — Grade A", org: "L.S. College, Muzaffarpur · 2023 — 2025", kind: "edu" },
] as const;

const CREDENTIALS = [
  { title: "Agentic AI Workshop", org: "Parul University — Projections Technical Festival", date: "Mar 2026", icon: Award },
  { title: "AI & Python Programming", org: "SkillLevel · Credential ID Sllcr207", date: "Feb 2026", icon: Award },
  { title: "Cybersecurity", org: "Enthusiast · building safe-by-design products", date: "Ongoing", icon: ShieldCheck },
];

const SKILLS = [
  "AI Automation",
  "Growth Hacking",
  "Social Media Strategy",
  "Vibe Coding",
  "Artificial Intelligence",
  "Managed Agency",
  "Business Ownership",
  "Product Building",
  "Cybersecurity",
  "Python",
];

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Label({ children, center }: { children: ReactNode; center?: boolean }) {
  return (
    <p className={`mb-5 flex items-center gap-3 font-term text-xs uppercase tracking-[0.3em] text-signal ${center ? "justify-center" : ""}`}>
      <span className="h-px w-10 bg-signal" aria-hidden />
      {children}
    </p>
  );
}

function useTyping(words: string[]) {
  const [text, setText] = useState(words[0]);
  useEffect(() => {
    let w = 0;
    let i = words[0].length;
    let del = true;
    const id = setInterval(() => {
      if (del) {
        i--;
        if (i <= 0) {
          del = false;
          w = (w + 1) % words.length;
        }
      } else {
        i++;
        if (i >= words[w].length + 14) del = true;
      }
      setText(words[w].slice(0, Math.max(0, Math.min(i, words[w].length))));
    }, 70);
    return () => clearInterval(id);
  }, [words]);
  return text;
}

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / 1400);
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      setN(0);
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);
  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}

function Clock() {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const f = () =>
      setT(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }));
    f();
    const id = setInterval(f, 15000);
    return () => clearInterval(id);
  }, []);
  return <span>{t} IST</span>;
}

function TiltCard({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <article
      ref={ref}
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg)`;
        el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
        el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
      }}
      onMouseLeave={() => {
        if (ref.current) ref.current.style.transform = "";
      }}
      className={`transition-transform duration-200 ease-out ${className}`}
    >
      {children}
    </article>
  );
}

export default function PersonalSite() {
  const [open, setOpen] = useState(false);
  const role = useTyping(ROLES);
  const spot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (spot.current) spot.current.style.transform = `translate(${e.clientX - 300}px, ${e.clientY - 300}px)`;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background font-sans text-foreground">
      {/* Cursor glow */}
      <div
        ref={spot}
        className="signal-glow pointer-events-none fixed left-0 top-0 z-0 hidden h-[600px] w-[600px] opacity-20 md:block"
        aria-hidden
      />

      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/85">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8" aria-label="Main">
          <button onClick={() => scrollTo("top")} className="flex min-w-0 items-center gap-3">
            <img src="/logo.jpeg" alt="" className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-signal/60" />
            <span className="truncate font-grotesk text-lg font-bold tracking-tight">
              The Abhi<span className="text-signal">.</span>
            </span>
          </button>
          <div className="hidden items-center gap-8 lg:flex">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => scrollTo(n.id)}
                className="group relative text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {n.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-signal transition-all group-hover:w-full" />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 text-xs text-muted-foreground xl:flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-signal" /> Available · <Clock />
            </span>
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-full bg-signal px-5 py-2 text-sm font-semibold text-signal-foreground transition-transform hover:-translate-y-0.5 sm:inline-flex"
            >
              Let's talk <ArrowUpRight className="h-4 w-4" />
            </a>
            <button
              className="grid h-10 w-10 place-items-center rounded-full border border-border lg:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
        {open && (
          <div className="border-t border-border bg-background px-5 py-4 lg:hidden">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  setOpen(false);
                  scrollTo(n.id);
                }}
                className="block w-full py-3 text-left font-grotesk text-2xl font-bold"
              >
                {n.label}
              </button>
            ))}
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center justify-center gap-2 rounded-full bg-signal py-3 font-semibold text-signal-foreground"
            >
              Let's talk <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        )}
      </header>

      {/* Hero */}
      <section id="top" className="relative z-10 flex min-h-[100svh] flex-col justify-center overflow-hidden pt-28 pb-12 sm:pt-32">
        <div className="absolute inset-0 opacity-[0.08]">
          <Suspense fallback={null}>
            <MatrixRain />
          </Suspense>
        </div>
        <div className="grid-lines absolute inset-0 opacity-50" aria-hidden />
        <div className="signal-glow orb pointer-events-none absolute -right-40 -top-40 h-[640px] w-[640px] opacity-50" aria-hidden />
        <div className="signal-glow orb pointer-events-none absolute -bottom-60 -left-40 h-[520px] w-[520px] opacity-25 [animation-delay:-7s]" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" aria-hidden />

        <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
          <div className="fade-up min-w-0">
            <p className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-signal" /> Hi, I'm The Abhi
            </p>
            <h1 className="font-grotesk text-[clamp(3rem,7vw,6.5rem)] font-extrabold leading-[0.9] tracking-[-0.04em]">
              Abhishek
              <br />
              <span className="text-signal">Sharma.</span>
            </h1>
            <p className="mt-7 h-9 font-grotesk text-2xl font-bold sm:text-3xl">
              <span className="text-muted-foreground">I'm a </span>
              <span className="text-signal">{role}</span>
              <span className="blink ml-1 inline-block h-7 w-[3px] translate-y-1 bg-signal" />
            </p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Founder of <span className="text-foreground">Buildwell Studio</span>. I build AI-driven social growth and
              automation for global brands — and ship products like OrganicSMM, CoreSkils, Zyrozo &amp; AutoClipper.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <button
                onClick={() => scrollTo("ventures")}
                className="inline-flex items-center gap-2 rounded-full bg-signal px-7 py-3.5 font-semibold text-signal-foreground shadow-[0_0_50px_-12px_var(--signal)] transition-transform hover:-translate-y-0.5"
              >
                <Rocket className="h-4 w-4" /> See my ventures
              </button>
              <a
                href={LINKEDIN}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 font-semibold transition-colors hover:border-signal hover:text-signal"
              >
                <Linkedin className="h-4 w-4" /> LinkedIn
              </a>
            </div>
          </div>

          {/* Portrait card */}
          <div className="fade-up relative mx-auto w-full max-w-sm [animation-delay:150ms]">
            <div className="absolute -inset-3 rounded-[2.4rem] bg-gradient-to-br from-signal/40 via-transparent to-signal/10 blur-2xl" aria-hidden />
            <div className="relative overflow-hidden rounded-[2rem] border border-signal/30 bg-secondary">
              <div className="relative aspect-[4/5]">
                <img src="/logo.jpeg" alt="Abhishek Sharma — The Abhi" className="h-full w-full object-cover grayscale contrast-110" width={480} height={600} />
                <div className="scan-sweep absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-transparent via-signal/15 to-transparent" aria-hidden />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/80 to-transparent p-6">
                  <p className="font-grotesk text-2xl font-bold">The Abhi</p>
                  <p className="text-sm text-muted-foreground">Founder · Gujarat, India</p>
                </div>
              </div>
            </div>
            <div className="absolute -left-5 top-8 rotate-[-6deg] rounded-full bg-signal px-4 py-2 text-xs font-bold uppercase tracking-wider text-signal-foreground shadow-lg">
              #OpenToWork
            </div>
            <div className="absolute -right-4 bottom-24 flex items-center gap-2 rounded-2xl border border-border bg-background/90 px-4 py-3 shadow-lg">
              <Briefcase className="h-4 w-4 text-signal" />
              <div className="leading-tight">
                <p className="text-sm font-bold">5 ventures</p>
                <p className="text-[11px] text-muted-foreground">& counting</p>
              </div>
            </div>
          </div>
        </div>

        <dl className="relative mx-auto mt-16 grid w-full max-w-7xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-1 bg-background px-5 py-6 sm:px-8">
              <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{s.label}</dt>
              <dd className="font-grotesk text-4xl font-extrabold text-signal sm:text-5xl">
                <Counter value={s.value} suffix={s.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Marquee */}
      <div className="relative z-10 -rotate-1 overflow-hidden bg-signal py-4 text-signal-foreground" aria-hidden>
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap font-grotesk text-2xl font-extrabold uppercase sm:text-3xl">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} className="flex items-center gap-10">
              {m} <Sparkles className="h-5 w-5" />
            </span>
          ))}
        </div>
      </div>

      {/* About */}
      <section id="about" className="relative z-10 scroll-mt-20 py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Label>About me</Label>
          <h2 className="max-w-4xl font-grotesk text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            A student who builds <span className="text-signal">companies</span> — not just projects.
          </h2>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {[
              ["01", "The origin", "Started in 2023 selling digital products on Whop — and turned that hustle into a family of ventures."],
              ["02", "The mission", "Use AI and automation to help creators and brands grow faster, smarter and more organically."],
              ["03", "The edge", "A B.Tech CSE mind with a founder's instinct — I design, build and ship, end to end."],
            ].map(([n, h, t]) => (
              <div key={n} className="group relative overflow-hidden rounded-3xl border border-border bg-secondary/30 p-8 transition-colors hover:border-signal/60">
                <span className="absolute -right-2 -top-6 font-grotesk text-[8rem] font-extrabold leading-none text-foreground/5 transition-colors group-hover:text-signal/15">
                  {n}
                </span>
                <h3 className="relative font-grotesk text-2xl font-bold">{h}</h3>
                <p className="relative mt-4 text-lg leading-relaxed text-muted-foreground">{t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ventures */}
      <section id="ventures" className="relative z-10 scroll-mt-20 border-t border-border py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Label>Ventures</Label>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-grotesk text-4xl font-bold tracking-tight sm:text-6xl">
              Things I'm <span className="text-signal">building</span>.
            </h2>
            <p className="max-w-xs text-muted-foreground">Five brands, one vision — growth that feels natural and scales globally.</p>
          </div>
          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {VENTURES.map((v, i) => (
              <TiltCard
                key={v.name}
                className={`group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border p-7 sm:p-8 ${
                  v.featured
                    ? "border-signal bg-signal text-signal-foreground md:col-span-2"
                    : "border-border bg-secondary/30 hover:border-signal"
                }`}
              >
                {!v.featured && (
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100"
                    style={{ background: "radial-gradient(320px circle at var(--mx) var(--my), color-mix(in oklab, var(--signal) 14%, transparent), transparent)" }}
                    aria-hidden
                  />
                )}
                <div className="relative">
                  <div className="flex items-center justify-between gap-4">
                    <span className={`font-term text-xs ${v.featured ? "" : "text-muted-foreground"}`}>0{i + 1}</span>
                    <ArrowUpRight
                      className={`h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 ${v.featured ? "" : "text-signal"}`}
                    />
                  </div>
                  <h3 className={`mt-6 break-words font-grotesk font-extrabold tracking-tight ${v.featured ? "text-4xl sm:text-6xl" : "text-2xl"}`}>
                    {v.name}
                  </h3>
                  <p className="mt-2 text-sm font-semibold">{v.role}</p>
                  <p className={`mt-5 leading-relaxed ${v.featured ? "max-w-xl text-lg opacity-80" : "text-muted-foreground"}`}>{v.text}</p>
                </div>
                <div className="relative mt-8">
                  <div className="flex flex-wrap gap-2">
                    {v.tags.map((t) => (
                      <span
                        key={t}
                        className={`rounded-full border px-3 py-1 text-xs ${v.featured ? "border-signal-foreground/30" : "border-border text-muted-foreground"}`}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className={`mt-5 text-xs uppercase tracking-[0.15em] ${v.featured ? "opacity-70" : "text-muted-foreground"}`}>
                    {v.since} · {v.place}
                  </p>
                </div>
              </TiltCard>
            ))}
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="group flex min-h-56 flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border p-8 text-center transition-colors hover:border-signal"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-signal text-signal-foreground transition-transform group-hover:scale-110">
                <ArrowUpRight className="h-6 w-6" />
              </span>
              <p className="font-grotesk text-2xl font-bold">Your brand next?</p>
              <p className="text-sm text-muted-foreground">Let's build it together</p>
            </a>
          </div>
        </div>
      </section>

      {/* Journey */}
      <section id="journey" className="relative z-10 scroll-mt-20 border-t border-border py-20 sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Label>Journey</Label>
            <h2 className="font-grotesk text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              From Muzaffarpur to <span className="text-signal">global clients</span>.
            </h2>
            <p className="mt-6 max-w-sm text-muted-foreground">Three years of building, learning and shipping — one milestone at a time.</p>
          </div>
          <ol className="relative min-w-0 space-y-4 before:absolute before:bottom-6 before:left-[27px] before:top-6 before:w-px before:bg-border">
            {JOURNEY.map((j, i) => (
              <li key={i} className="group relative flex gap-5">
                <span className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-border bg-background text-signal transition-colors group-hover:border-signal group-hover:bg-signal group-hover:text-signal-foreground">
                  {j.kind === "edu" ? <GraduationCap className="h-5 w-5" /> : <Briefcase className="h-5 w-5" />}
                </span>
                <div className="min-w-0 flex-1 rounded-2xl border border-border bg-secondary/20 p-5 transition-colors group-hover:border-signal/50">
                  <p className="font-term text-xs text-signal">{j.year}</p>
                  <h3 className="mt-1 font-grotesk text-xl font-bold sm:text-2xl">{j.title}</h3>
                  <p className="mt-1 text-muted-foreground">{j.org}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Credentials */}
      <section id="credentials" className="relative z-10 scroll-mt-20 border-t border-border py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Label>Credentials & skills</Label>
          <h2 className="font-grotesk text-4xl font-bold tracking-tight sm:text-6xl">
            Always <span className="text-signal">learning</span>.
          </h2>
          <div className="mt-14 grid gap-4 lg:grid-cols-4">
            {CREDENTIALS.map((c) => (
              <div key={c.title} className="rounded-3xl border border-border bg-secondary/20 p-7 transition-colors hover:border-signal/60">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-signal/10 text-signal">
                  <c.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-6 font-grotesk text-xl font-bold">{c.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{c.org}</p>
                <p className="mt-6 font-term text-xs uppercase tracking-[0.2em] text-signal">{c.date}</p>
              </div>
            ))}
            <div className="rounded-3xl border border-signal bg-signal p-7 text-signal-foreground">
              <Rocket className="h-6 w-6" />
              <p className="mt-6 font-term text-xs uppercase tracking-[0.2em]">Project · Jan 2026 — Present</p>
              <h3 className="mt-2 font-grotesk text-xl font-bold">James Portal: AI Revenue Scaling Hub</h3>
              <p className="mt-2 text-sm opacity-80">A complete ecosystem for social media income and revenue scaling.</p>
            </div>
          </div>

          <div className="mt-14 flex flex-wrap gap-3">
            {SKILLS.map((s) => (
              <span
                key={s}
                className="rounded-full border border-border px-5 py-2.5 font-grotesk text-sm font-semibold transition-colors hover:border-signal hover:bg-signal hover:text-signal-foreground sm:text-base"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="relative z-10 scroll-mt-20 overflow-hidden border-t border-border py-24 sm:py-36">
        <div className="signal-glow orb pointer-events-none absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 opacity-40" aria-hidden />
        <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-8">
          <Label center>Contact</Label>
          <h2 className="font-grotesk text-[clamp(2.4rem,7vw,6rem)] font-extrabold leading-[0.92] tracking-[-0.04em]">
            Let's build
            <br />
            something <span className="text-signal">big.</span>
          </h2>
          <p className="mx-auto mt-8 max-w-xl text-lg text-muted-foreground">
            Brands, partnerships, agency work or just a hello — my LinkedIn inbox is always open.
          </p>
          <a
            href={LINKEDIN}
            target="_blank"
            rel="noreferrer"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-signal px-9 py-4 text-lg font-bold text-signal-foreground shadow-[0_0_60px_-10px_var(--signal)] transition-transform hover:-translate-y-1"
          >
            <Linkedin className="h-5 w-5" /> Message me on LinkedIn
          </a>
        </div>
      </section>

      <footer className="relative z-10 overflow-hidden border-t border-border">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-3">
          <div>
            <h3 className="font-grotesk text-2xl font-extrabold tracking-tight">
              The Abhi<span className="text-signal">.</span>
            </h3>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              Thank you for visiting my personal portfolio. Connect with me over socials.
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Keep rising <Rocket className="inline h-4 w-4 text-signal" /> — let's build something big together.
            </p>
          </div>

          <div>
            <h3 className="font-grotesk text-2xl font-extrabold tracking-tight">Quick Links</h3>
            <ul className="mt-5 space-y-3">
              {[{ id: "top", label: "Home" }, ...NAV].map((n) => (
                <li key={n.id}>
                  <button
                    onClick={() => (n.id === "top" ? window.scrollTo({ top: 0, behavior: "smooth" }) : scrollTo(n.id))}
                    className="group inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-signal"
                  >
                    <ChevronRight className="h-4 w-4 text-signal transition-transform group-hover:translate-x-1" />
                    {n.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-grotesk text-2xl font-extrabold tracking-tight">Contact Info</h3>
            <ul className="mt-5 space-y-4 text-muted-foreground">
              <li>
                <a href="tel:+918678809445" className="inline-flex items-center gap-3 hover:text-signal">
                  <Phone className="h-4 w-4 text-signal" /> +91 8678809445
                </a>
              </li>
              <li>
                <a href="mailto:develpoerabhi@gmail.com" className="inline-flex items-center gap-3 break-all hover:text-signal">
                  <Mail className="h-4 w-4 shrink-0 text-signal" /> develpoerabhi@gmail.com
                </a>
              </li>
              <li className="inline-flex items-center gap-3">
                <MapPin className="h-4 w-4 text-signal" /> Bihar, India-842002
              </li>
            </ul>
            <div className="mt-6 flex gap-3">
              {[
                { href: LINKEDIN, label: "LinkedIn", Icon: Linkedin },
                { href: "mailto:develpoerabhi@gmail.com", label: "Email", Icon: Mail },
                { href: "tel:+918678809445", label: "Call", Icon: Phone },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="grid h-11 w-11 place-items-center rounded-full border border-border transition-all hover:-translate-y-1 hover:border-signal hover:bg-signal hover:text-signal-foreground"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-border">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-6 text-sm text-muted-foreground sm:px-8">
            <p>© {new Date().getFullYear()} Abhishek Sharma · theabhi.life</p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top"
              className="grid h-11 w-11 place-items-center rounded-full bg-signal text-signal-foreground transition-transform hover:-translate-y-1"
            >
              <ChevronUp className="h-5 w-5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
