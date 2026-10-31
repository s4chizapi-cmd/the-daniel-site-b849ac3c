import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Linkedin, Lock, Menu, Terminal, X, Zap } from "lucide-react";

const MatrixRain = lazy(() => import("@/components/personal/MatrixRain"));

const LINKEDIN = "https://www.linkedin.com/in/coderrabhi/";

const NAV = [
  { id: "about", label: "whoami" },
  { id: "ventures", label: "ventures" },
  { id: "journey", label: "git log" },
  { id: "arsenal", label: "arsenal" },
  { id: "contact", label: "connect" },
];

const ROLES = ["Founder", "Agency Owner", "AI Growth Hacker", "Automation Architect", "Cybersecurity Enthusiast"];

const BOOT = [
  "> booting abhi.sys v26.10 ...",
  "> loading modules: buildwell · organicsmm · coreskils · zyrozo · autoclipper",
  "> bypassing ordinary ...  [ OK ]",
  "> identity verified: ABHISHEK SHARMA",
  "> ACCESS GRANTED_",
];

const STATS = [
  { value: 5, suffix: "", label: "Ventures live" },
  { value: 3, suffix: "+", label: "Years shipping" },
  { value: 500, suffix: "+", label: "Network" },
  { value: 5, suffix: "", label: "Certifications" },
];

const MARQUEE = ["Buildwell Studio", "OrganicSMM", "CoreSkils", "Zyrozo", "AutoClipper", "AI Automation", "Growth Hacking", "Cybersecurity"];

const VENTURES = [
  {
    code: "OP-01",
    name: "Buildwell Studio",
    role: "Founder & Agency Owner",
    since: "Oct 2026 — Present",
    place: "Gujarat, IN",
    text: "My agency. We help brands launch, automate and scale — products, websites and social growth systems built end to end.",
    tags: ["Agency", "Business Ownership", "Growth Systems"],
    featured: true,
  },
  {
    code: "OP-02",
    name: "OrganicSMM",
    role: "Founder · AI Growth Platform",
    since: "Mar 2026 — Present",
    place: "New York, US",
    text: "Proprietary AI that drives natural engagement and sustainable organic growth for global clients.",
    tags: ["Growth Hacking", "AI"],
  },
  {
    code: "OP-03",
    name: "CoreSkils",
    role: "Founder & Product Lead",
    since: "Sep 2026 — Present",
    place: "Vadodara, IN",
    text: "A creator-first platform for experts to publish digital products, courses and live classes.",
    tags: ["EdTech", "Product"],
  },
  {
    code: "OP-04",
    name: "Zyrozo",
    role: "Founder",
    since: "Present",
    place: "Remote",
    text: "AI-driven tools for creators and brands — built under the Abhi umbrella.",
    tags: ["AI Products"],
  },
  {
    code: "OP-05",
    name: "AutoClipper",
    role: "Builder",
    since: "Present",
    place: "Remote",
    text: "Short-form automation that turns long videos into ready-to-post clips at scale.",
    tags: ["Automation", "Content"],
  },
];

const GITLOG = [
  { hash: "b7e1d04", date: "Oct 2026", msg: "feat: launch Buildwell Studio — founder & agency owner", tag: "HEAD" },
  { hash: "c0r35k1", date: "Sep 2026", msg: "feat: ship CoreSkils — founder & product lead" },
  { hash: "0r9sm4a", date: "Mar 2026", msg: "feat: build OrganicSMM — official AI growth platform" },
  { hash: "a9e7c1f", date: "Mar 2026", msg: "cert: Agentic AI Workshop — Parul University, Projections" },
  { hash: "py7h0n2", date: "Feb 2026", msg: "cert: AI & Python Programming — SkillLevel" },
  { hash: "j4m35p0", date: "Jan 2026", msg: "project: James Portal — AI revenue scaling hub" },
  { hash: "pu2025b", date: "May 2025", msg: "edu: B.Tech CSE @ Parul University (2025 — 2029)" },
  { hash: "wh0p23d", date: "Dec 2023", msg: "init: start selling digital products on Whop" },
  { hash: "lsc2023", date: "Feb 2023", msg: "edu: I.Sc Science @ L.S. College, Muzaffarpur — Grade A" },
];

const ARSENAL = [
  { group: "growth", items: ["Growth Hacking", "Social Media Strategy", "Organic Reach"] },
  { group: "build", items: ["Vibe Coding", "AI Automation", "Python", "Product Building"] },
  { group: "business", items: ["Managed Agency", "Business Ownership", "Digital Products"] },
  { group: "security", items: ["Cybersecurity", "Safe-by-design Systems"] },
];

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Tag({ children }: { children: ReactNode }) {
  return (
    <p className="mb-5 font-term text-xs uppercase tracking-[0.25em] text-signal">
      <span className="text-muted-foreground">~/abhi $</span> {children}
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
      const word = words[w];
      if (del) {
        i--;
        if (i <= 0) {
          del = false;
          w = (w + 1) % words.length;
        }
      } else {
        i++;
        if (i >= words[w].length + 12) del = true; // pause at full word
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
  const [t, setT] = useState("--:--:--");
  useEffect(() => {
    const f = () =>
      setT(
        new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour12: false }),
      );
    f();
    const id = setInterval(f, 1000);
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
        el.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg)`;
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
      {/* Boot screen — pure CSS, fades out on its own */}
      <div className="boot-screen fixed inset-0 z-[100] flex items-center bg-background px-6 font-term text-sm text-signal sm:px-16 sm:text-base" aria-hidden>
        <div className="space-y-2">
          {BOOT.map((l, i) => (
            <p key={l} className="boot-line" style={{ animationDelay: `${i * 0.38}s` }}>
              {l}
            </p>
          ))}
        </div>
      </div>

      {/* Cursor spotlight */}
      <div
        ref={spot}
        className="signal-glow pointer-events-none fixed left-0 top-0 z-0 hidden h-[600px] w-[600px] opacity-25 md:block"
        aria-hidden
      />
      <div className="scanlines pointer-events-none fixed inset-0 z-[60] opacity-40" aria-hidden />

      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/85">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8" aria-label="Main">
          <button onClick={() => scrollTo("top")} className="flex min-w-0 items-center gap-3">
            <img src="/logo.jpeg" alt="" className="h-9 w-9 shrink-0 rounded-md object-cover ring-1 ring-signal/50" />
            <span className="truncate font-hack text-lg font-bold uppercase tracking-wider">
              The<span className="text-signal">_</span>Abhi
            </span>
          </button>
          <div className="hidden items-center gap-7 lg:flex">
            {NAV.map((n, i) => (
              <button
                key={n.id}
                onClick={() => scrollTo(n.id)}
                className="font-term text-xs text-muted-foreground transition-colors hover:text-signal"
              >
                <span className="text-signal">0{i + 1}.</span> {n.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 font-term text-xs text-muted-foreground xl:flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-signal" /> <Clock />
            </span>
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-md border border-signal bg-signal/10 px-4 py-2 font-term text-xs font-bold uppercase text-signal transition-colors hover:bg-signal hover:text-signal-foreground sm:inline-flex"
            >
              ./connect <ArrowUpRight className="h-4 w-4" />
            </a>
            <button
              className="grid h-10 w-10 place-items-center rounded-md border border-border lg:hidden"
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
            {NAV.map((n, i) => (
              <button
                key={n.id}
                onClick={() => {
                  setOpen(false);
                  scrollTo(n.id);
                }}
                className="block w-full py-3 text-left font-hack text-2xl font-bold uppercase"
              >
                <span className="font-term text-sm text-signal">0{i + 1}.</span> {n.label}
              </button>
            ))}
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center justify-center gap-2 rounded-md bg-signal py-3 font-term font-bold uppercase text-signal-foreground"
            >
              ./connect <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        )}
      </header>

      {/* Hero */}
      <section id="top" className="relative z-10 min-h-[100svh] overflow-hidden pt-28 pb-16 sm:pt-32">
        <div className="absolute inset-0 opacity-[0.18]">
          <Suspense fallback={null}>
            <MatrixRain />
          </Suspense>
        </div>
        <div className="grid-lines absolute inset-0 opacity-60" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" aria-hidden />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center">
          <div className="fade-up min-w-0 [animation-delay:2.4s]">
            <p className="mb-6 inline-flex items-center gap-2 rounded-md border border-signal/40 bg-signal/5 px-3 py-1.5 font-term text-xs uppercase tracking-[0.2em] text-signal">
              <span className="h-2 w-2 animate-pulse rounded-full bg-signal" /> status: building empires
            </p>
            <p className="font-term text-sm text-muted-foreground sm:text-base">
              <span className="text-signal">root@abhi</span>:~$ whoami
            </p>
            <h1
              data-text="ABHISHEK SHARMA"
              className="glitch mt-3 font-hack text-[clamp(3rem,8vw,7.5rem)] font-bold uppercase leading-[0.88] tracking-tight"
            >
              ABHISHEK SHARMA
            </h1>
            <p className="mt-6 h-9 font-term text-xl text-foreground sm:text-2xl">
              <span className="text-signal">&gt;</span> {role}
              <span className="blink ml-0.5 inline-block h-6 w-3 translate-y-1 bg-signal" />
            </p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Founder of <span className="text-foreground">Buildwell Studio</span>. I engineer AI-driven social growth
              and automation for global brands — and ship products like OrganicSMM, CoreSkils, Zyrozo &amp; AutoClipper.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <button
                onClick={() => scrollTo("ventures")}
                className="inline-flex items-center gap-2 rounded-md bg-signal px-7 py-3.5 font-term text-sm font-bold uppercase text-signal-foreground shadow-[0_0_40px_-8px_var(--signal)] transition-transform hover:-translate-y-0.5"
              >
                <Zap className="h-4 w-4" /> View operations
              </button>
              <a
                href={LINKEDIN}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-border px-7 py-3.5 font-term text-sm font-bold uppercase transition-colors hover:border-signal hover:text-signal"
              >
                <Linkedin className="h-4 w-4" /> LinkedIn
              </a>
            </div>
          </div>

          {/* Identity card */}
          <div className="fade-up relative mx-auto w-full max-w-md [animation-delay:2.6s]">
            <div className="hud overflow-hidden rounded-lg border border-signal/40 bg-background">
              <div className="flex items-center justify-between border-b border-signal/30 px-4 py-2 font-term text-[11px] uppercase text-muted-foreground">
                <span className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-alert" />
                  <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/50" />
                  <span className="h-2.5 w-2.5 rounded-full bg-signal" />
                </span>
                <span>identity.exe</span>
                <Lock className="h-3.5 w-3.5 text-signal" />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src="/logo.jpeg" alt="Abhishek Sharma — The Abhi" className="h-full w-full object-cover grayscale contrast-125" width={480} height={360} />
                <div className="absolute inset-0 bg-signal/10 mix-blend-color" aria-hidden />
                <div className="scan-sweep absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-transparent via-signal/25 to-transparent" aria-hidden />
                <span className="absolute left-3 top-3 rounded bg-alert px-2 py-0.5 font-term text-[10px] font-bold uppercase text-foreground">
                  ● rec
                </span>
                <span className="absolute bottom-3 right-3 rounded bg-signal px-2 py-0.5 font-term text-[10px] font-bold uppercase text-signal-foreground">
                  #opentowork
                </span>
              </div>
              <pre className="overflow-x-auto p-4 font-term text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
{`{
  `}<span className="text-signal">"alias"</span>{`: "The Abhi",
  `}<span className="text-signal">"role"</span>{`: "Founder & Agency Owner",
  `}<span className="text-signal">"base"</span>{`: "Gujarat, India",
  `}<span className="text-signal">"study"</span>{`: "B.Tech CSE · Parul Univ.",
  `}<span className="text-signal">"mode"</span>{`: "always_shipping"
}`}
              </pre>
            </div>
          </div>
        </div>

        <dl className="relative mx-auto mt-16 grid max-w-7xl grid-cols-2 gap-px overflow-hidden border border-border bg-border md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-1 bg-background px-5 py-6 sm:px-8">
              <dt className="font-term text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{s.label}</dt>
              <dd className="font-hack text-4xl font-bold text-signal sm:text-5xl">
                <Counter value={s.value} suffix={s.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Marquee */}
      <div className="relative z-10 -rotate-1 overflow-hidden border-y-2 border-signal bg-signal py-3 text-signal-foreground" aria-hidden>
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap font-hack text-2xl font-bold uppercase sm:text-3xl">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} className="flex items-center gap-10">
              {m} <span className="font-term">//</span>
            </span>
          ))}
        </div>
      </div>

      {/* About */}
      <section id="about" className="relative z-10 scroll-mt-20 py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Tag>cat about.md</Tag>
          <h2 className="max-w-4xl font-hack text-4xl font-bold uppercase leading-[1.02] sm:text-6xl">
            A student who builds <span className="text-signal">companies</span> — not just projects.
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              ["01 / origin", "Started in 2023 selling digital products on Whop. Turned that hustle into a family of ventures."],
              ["02 / mission", "Use AI and automation to help creators and brands grow faster — and more organically."],
              ["03 / edge", "B.Tech CSE student and cybersecurity enthusiast. I build things that are fast and safe by design."],
            ].map(([h, t]) => (
              <div key={h} className="rounded-lg border border-border bg-secondary/30 p-6 transition-colors hover:border-signal/60">
                <p className="font-term text-xs uppercase tracking-[0.2em] text-signal">{h}</p>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ventures */}
      <section id="ventures" className="relative z-10 scroll-mt-20 border-t border-border py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Tag>ls ./ventures --classified</Tag>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-hack text-4xl font-bold uppercase sm:text-6xl">Active operations</h2>
            <p className="font-term text-xs uppercase text-muted-foreground">[ 05 files · clearance: founder ]</p>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {VENTURES.map((v) => (
              <TiltCard
                key={v.name}
                className={`group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-lg border p-7 sm:p-8 ${
                  v.featured
                    ? "border-signal bg-signal text-signal-foreground md:col-span-2"
                    : "border-border bg-secondary/30 hover:border-signal"
                }`}
              >
                {!v.featured && (
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100"
                    style={{ background: "radial-gradient(300px circle at var(--mx) var(--my), color-mix(in oklab, var(--signal) 14%, transparent), transparent)" }}
                    aria-hidden
                  />
                )}
                <div className="relative">
                  <div className="flex items-center justify-between gap-4 font-term text-xs uppercase">
                    <span className={v.featured ? "" : "text-signal"}>[{v.code}]</span>
                    <span className={`${v.featured ? "" : "text-muted-foreground"} transition-colors group-hover:text-current`}>
                      <span className="group-hover:hidden">● running</span>
                      <span className="hidden group-hover:inline">access granted</span>
                    </span>
                  </div>
                  <h3 className={`mt-6 break-words font-hack font-bold uppercase leading-none ${v.featured ? "text-5xl sm:text-7xl" : "text-3xl"}`}>
                    {v.name}
                  </h3>
                  <p className="mt-3 font-term text-xs font-bold uppercase tracking-wider">{v.role}</p>
                  <p className={`mt-5 leading-relaxed ${v.featured ? "max-w-xl text-lg" : "text-muted-foreground"}`}>{v.text}</p>
                </div>
                <div className="relative mt-8">
                  <div className="flex flex-wrap gap-2">
                    {v.tags.map((t) => (
                      <span
                        key={t}
                        className={`rounded border px-2.5 py-1 font-term text-[11px] uppercase ${
                          v.featured ? "border-signal-foreground/40" : "border-border text-muted-foreground"
                        }`}
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                  <p className={`mt-5 font-term text-[11px] uppercase tracking-[0.15em] ${v.featured ? "" : "text-muted-foreground"}`}>
                    {v.since} · {v.place}
                  </p>
                </div>
              </TiltCard>
            ))}
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="group flex min-h-56 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border p-8 text-center transition-colors hover:border-signal hover:text-signal"
            >
              <Terminal className="h-8 w-8" />
              <p className="font-hack text-2xl font-bold uppercase">OP-06 · Your brand?</p>
              <p className="font-term text-xs uppercase text-muted-foreground group-hover:text-signal">Let's build it together →</p>
            </a>
          </div>
        </div>
      </section>

      {/* Journey — git log */}
      <section id="journey" className="relative z-10 scroll-mt-20 border-t border-border py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Tag>git log --oneline --life</Tag>
          <h2 className="font-hack text-4xl font-bold uppercase sm:text-6xl">
            Muzaffarpur → <span className="text-signal">the world</span>
          </h2>
          <div className="mt-12 overflow-hidden rounded-lg border border-border bg-secondary/20">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3 font-term text-xs text-muted-foreground">
              <Terminal className="h-4 w-4 text-signal" /> abhi@journey: ~/life (main)
            </div>
            <ol className="divide-y divide-border font-term text-sm">
              {GITLOG.map((g) => (
                <li key={g.hash} className="grid gap-1 px-4 py-4 transition-colors hover:bg-signal/5 sm:grid-cols-[110px_100px_minmax(0,1fr)] sm:gap-4 sm:px-6">
                  <span className="text-alert">{g.hash}</span>
                  <span className="text-muted-foreground">{g.date}</span>
                  <span className="min-w-0 text-foreground">
                    {g.tag && (
                      <span className="mr-2 rounded bg-signal px-1.5 py-0.5 text-[10px] font-bold text-signal-foreground">{g.tag}</span>
                    )}
                    {g.msg}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Arsenal */}
      <section id="arsenal" className="relative z-10 scroll-mt-20 border-t border-border py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Tag>./arsenal --list</Tag>
          <h2 className="font-hack text-4xl font-bold uppercase sm:text-6xl">The arsenal</h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ARSENAL.map((a) => (
              <div key={a.group} className="hud rounded-lg border border-border bg-secondary/20 p-6">
                <p className="font-term text-xs uppercase tracking-[0.2em] text-signal">/{a.group}</p>
                <ul className="mt-5 space-y-3">
                  {a.items.map((i) => (
                    <li key={i} className="flex items-center gap-3 font-hack text-lg font-semibold">
                      <span className="font-term text-signal">▸</span> {i}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="relative z-10 scroll-mt-20 overflow-hidden border-t border-border py-24 sm:py-36">
        <div className="absolute inset-0 opacity-[0.12]">
          <Suspense fallback={null}>
            <MatrixRain />
          </Suspense>
        </div>
        <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-8">
          <p className="font-term text-sm text-muted-foreground">
            <span className="text-signal">root@abhi</span>:~$ ping abhishek --collab
          </p>
          <h2
            data-text="LET'S BUILD SOMETHING DANGEROUS."
            className="glitch mt-6 font-hack text-[clamp(2.4rem,7vw,6rem)] font-bold uppercase leading-[0.92]"
          >
            LET'S BUILD SOMETHING DANGEROUS.
          </h2>
          <p className="mx-auto mt-8 max-w-xl text-lg text-muted-foreground">
            Brands, partnerships, agency work or just a hello — my LinkedIn inbox is always open.
          </p>
          <a
            href={LINKEDIN}
            target="_blank"
            rel="noreferrer"
            className="mt-10 inline-flex items-center gap-3 rounded-md bg-signal px-9 py-4 font-term text-base font-bold uppercase text-signal-foreground shadow-[0_0_60px_-10px_var(--signal)] transition-transform hover:-translate-y-1"
          >
            <Linkedin className="h-5 w-5" /> ./message --linkedin
          </a>
        </div>
      </section>

      <footer className="relative z-10 border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 font-term text-xs uppercase text-muted-foreground sm:flex-row sm:px-8">
          <p>© {new Date().getFullYear()} Abhishek Sharma · theabhi.life</p>
          <p className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-signal" /> all systems operational
          </p>
          <a href={LINKEDIN} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-signal">
            <Linkedin className="h-4 w-4" /> /in/coderrabhi
          </a>
        </div>
      </footer>
    </div>
  );
}
