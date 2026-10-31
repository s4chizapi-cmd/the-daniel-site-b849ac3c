import { useState } from "react";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  GraduationCap,
  Linkedin,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

const LINKEDIN = "https://www.linkedin.com/in/coderrabhi/";

const NAV = [
  { id: "about", label: "About" },
  { id: "ventures", label: "Ventures" },
  { id: "journey", label: "Journey" },
  { id: "credentials", label: "Credentials" },
  { id: "contact", label: "Contact" },
];

const STATS = [
  { value: "5", label: "Ventures building" },
  { value: "2.9+", label: "Years on Whop" },
  { value: "500+", label: "LinkedIn network" },
  { value: "5", label: "Certifications" },
];

const MARQUEE = [
  "Buildwell Studio",
  "OrganicSMM",
  "CoreSkils",
  "Zyrozo",
  "AutoClipper",
  "AI Automation",
  "Growth Hacking",
  "Cybersecurity",
];

const VENTURES = [
  {
    name: "Buildwell Studio",
    role: "Founder & Agency Owner",
    since: "Oct 2026 — Present",
    place: "Gujarat, India · Remote",
    text: "A growth and build agency helping brands launch, automate and scale — from product and websites to social growth systems.",
    tags: ["Agency Services", "Business Ownership"],
    featured: true,
  },
  {
    name: "OrganicSMM",
    role: "Founder · Official AI Growth Platform",
    since: "Mar 2026 — Present",
    place: "New York, USA · Remote",
    text: "Next-generation platform for scaling brand authority, using proprietary AI to drive natural engagement and sustainable organic growth for global clients.",
    tags: ["Growth Hacking", "Social Strategy"],
  },
  {
    name: "CoreSkils",
    role: "Founder & Product Lead",
    since: "Sep 2026 — Present",
    place: "Vadodara, India · Remote",
    text: "A creator-first learning platform where educators and independent experts publish digital products, courses and live classes.",
    tags: ["EdTech", "Product"],
  },
  {
    name: "Zyrozo",
    role: "Founder",
    since: "Present",
    place: "Remote",
    text: "A product venture under the Abhi umbrella, focused on AI-driven tools for creators and brands.",
    tags: ["AI Products"],
  },
  {
    name: "AutoClipper",
    role: "Builder",
    since: "Present",
    place: "Remote",
    text: "Automation for short-form content — turning long videos into ready-to-post clips at scale.",
    tags: ["Automation", "Content"],
  },
];

const JOURNEY = [
  { year: "2026", title: "Founder & Agency Owner", org: "Buildwell Studio", kind: "work" },
  { year: "2026", title: "Founder & Product Lead", org: "CoreSkils", kind: "work" },
  { year: "2026", title: "Founder — AI Growth Platform", org: "OrganicSMM", kind: "work" },
  { year: "2025", title: "B.Tech, Computer Science", org: "Parul University · 2025 — 2029", kind: "edu" },
  { year: "2023", title: "Self-employed creator", org: "Whop · Dec 2023 — Present", kind: "work" },
  { year: "2023", title: "I.Sc, Science — Grade A", org: "L.S. College, Muzaffarpur · 2023 — 2025", kind: "edu" },
] as const;

const CREDENTIALS = [
  {
    title: "Agentic AI Workshop",
    org: "Parul University — Projections Technical Festival",
    date: "Mar 2026",
  },
  {
    title: "Artificial Intelligence & Python Programming",
    org: "SkillLevel · Credential ID Sllcr207",
    date: "Feb 2026",
  },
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

function Label({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return (
    <p className={`mb-4 flex items-center gap-3 ${center ? "justify-center" : ""} font-mono text-xs uppercase tracking-[0.3em] text-signal`}>
      <span className="h-px w-8 bg-signal" aria-hidden />
      {children}
    </p>
  );
}

export default function PersonalSite() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/90">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8" aria-label="Main">
          <button onClick={() => scrollTo("top")} className="flex min-w-0 items-center gap-3">
            <img src="/logo.jpeg" alt="" className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-border" />
            <span className="truncate font-grotesk text-lg font-bold tracking-tight">
              The Abhi<span className="text-signal">.</span>
            </span>
          </button>
          <div className="hidden items-center gap-8 md:flex">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => scrollTo(n.id)}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {n.label}
              </button>
            ))}
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-2 text-sm font-semibold text-signal-foreground transition-transform hover:-translate-y-0.5"
            >
              Let's talk <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          <button
            className="grid h-10 w-10 place-items-center rounded-full border border-border md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
        {open && (
          <div className="border-t border-border bg-background px-5 py-4 md:hidden">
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
      <section id="top" className="relative grid-lines pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="signal-glow pointer-events-none absolute -top-32 right-[-10%] h-[520px] w-[520px] opacity-60" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
          <div className="fade-up min-w-0">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-signal" aria-hidden /> Founder · Builder · B.Tech CSE
            </p>
            <h1 className="font-grotesk text-[clamp(3.2rem,11vw,8.5rem)] font-extrabold leading-[0.88] tracking-[-0.04em]">
              Abhishek
              <br />
              Sharma<span className="text-signal">.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              I build <span className="text-foreground">AI-driven social growth</span> and{" "}
              <span className="text-foreground">automation</span> for global brands — running Buildwell Studio and
              shipping OrganicSMM, CoreSkils, Zyrozo &amp; AutoClipper.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <button
                onClick={() => scrollTo("ventures")}
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 font-semibold text-background transition-transform hover:-translate-y-0.5"
              >
                See my ventures <ArrowUpRight className="h-4 w-4" />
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

          <div className="fade-up relative mx-auto w-full max-w-sm [animation-delay:150ms]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-border bg-secondary">
              <img
                src="/logo.jpeg"
                alt="Abhishek Sharma — The Abhi"
                className="h-full w-full object-cover grayscale"
                width={480}
                height={600}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/70 to-transparent p-6">
                <p className="font-grotesk text-2xl font-bold">The Abhi</p>
                <p className="text-sm text-muted-foreground">Gujarat, India · Working globally</p>
              </div>
            </div>
            <div className="absolute -left-4 top-6 rotate-[-6deg] rounded-full bg-signal px-4 py-2 text-xs font-bold uppercase tracking-wider text-signal-foreground shadow-lg">
              #OpenToWork
            </div>
          </div>
        </div>

        <dl className="relative mx-auto mt-16 grid max-w-6xl grid-cols-2 gap-px overflow-hidden border-y border-border bg-border px-0 sm:mt-24 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-1 bg-background px-5 py-6 sm:px-8">
              <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{s.label}</dt>
              <dd className="font-grotesk text-4xl font-extrabold sm:text-5xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Marquee */}
      <div className="overflow-hidden border-y border-border bg-signal py-4 text-signal-foreground" aria-hidden>
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap font-grotesk text-2xl font-bold uppercase sm:text-3xl">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} className="flex items-center gap-10">
              {m} <Sparkles className="h-5 w-5" />
            </span>
          ))}
        </div>
      </div>

      {/* About */}
      <section id="about" className="scroll-mt-20 py-20 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <Label>About me</Label>
          <div className="min-w-0">
            <h2 className="font-grotesk text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              A student who builds companies — not just projects.
            </h2>
            <div className="mt-8 grid gap-6 text-lg leading-relaxed text-muted-foreground md:grid-cols-2">
              <p>
                I'm Abhishek, a B.Tech Computer Science student at Parul University and a founder at heart. I started
                selling digital products on Whop in 2023, and since then I've turned that hustle into a family of
                ventures.
              </p>
              <p>
                My focus is simple: use AI and automation to help creators and brands grow faster and more organically.
                Alongside that, I'm deeply into cybersecurity and building things that are safe by design.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Ventures */}
      <section id="ventures" className="scroll-mt-20 border-t border-border py-20 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Label>Ventures</Label>
          <h2 className="max-w-3xl font-grotesk text-3xl font-bold tracking-tight sm:text-5xl">
            Things I'm building right now.
          </h2>
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {VENTURES.map((v, i) => (
              <article
                key={v.name}
                className={`group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border p-7 transition-colors sm:p-8 ${
                  v.featured
                    ? "border-signal bg-signal text-signal-foreground md:col-span-2 lg:row-span-2"
                    : "border-border bg-secondary/40 hover:border-signal"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span className={`font-mono text-xs ${v.featured ? "" : "text-muted-foreground"}`}>
                      0{i + 1}
                    </span>
                    <ArrowUpRight
                      className={`h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 ${
                        v.featured ? "" : "text-signal"
                      }`}
                    />
                  </div>
                  <h3
                    className={`mt-6 font-grotesk font-extrabold tracking-tight ${
                      v.featured ? "text-4xl sm:text-6xl" : "text-2xl sm:text-3xl"
                    }`}
                  >
                    {v.name}
                  </h3>
                  <p className={`mt-2 text-sm font-semibold ${v.featured ? "" : "text-foreground"}`}>{v.role}</p>
                  <p
                    className={`mt-5 leading-relaxed ${
                      v.featured ? "max-w-lg text-lg opacity-80" : "text-muted-foreground"
                    }`}
                  >
                    {v.text}
                  </p>
                </div>
                <div className="mt-8">
                  <div className="flex flex-wrap gap-2">
                    {v.tags.map((t) => (
                      <span
                        key={t}
                        className={`rounded-full border px-3 py-1 text-xs ${
                          v.featured ? "border-signal-foreground/30" : "border-border text-muted-foreground"
                        }`}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className={`mt-5 text-xs uppercase tracking-[0.15em] ${v.featured ? "opacity-70" : "text-muted-foreground"}`}>
                    {v.since} · {v.place}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Journey */}
      <section id="journey" className="scroll-mt-20 border-t border-border py-20 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <Label>Journey</Label>
            <h2 className="font-grotesk text-3xl font-bold tracking-tight sm:text-5xl">From Muzaffarpur to global clients.</h2>
          </div>
          <ol className="min-w-0 border-l border-border">
            {JOURNEY.map((j, i) => (
              <li key={i} className="relative pb-10 pl-8 last:pb-0">
                <span className="absolute -left-[9px] top-1 grid h-[17px] w-[17px] place-items-center rounded-full border border-signal bg-background">
                  <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                </span>
                <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  <span className="font-mono text-signal">{j.year}</span>
                  {j.kind === "edu" ? (
                    <span className="inline-flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5" /> Education</span>
                  ) : (
                    <span className="inline-flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" /> Work</span>
                  )}
                </div>
                <h3 className="mt-2 font-grotesk text-xl font-bold sm:text-2xl">{j.title}</h3>
                <p className="mt-1 text-muted-foreground">{j.org}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Credentials */}
      <section id="credentials" className="scroll-mt-20 border-t border-border py-20 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Label>Credentials &amp; projects</Label>
          <div className="grid gap-4 lg:grid-cols-3">
            {CREDENTIALS.map((c) => (
              <div key={c.title} className="rounded-3xl border border-border p-7">
                <Award className="h-6 w-6 text-signal" />
                <h3 className="mt-6 font-grotesk text-xl font-bold">{c.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{c.org}</p>
                <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Issued {c.date}</p>
              </div>
            ))}
            <div className="rounded-3xl border border-signal p-7">
              <ShieldCheck className="h-6 w-6 text-signal" />
              <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-signal">Project · Jan 2026 — Present</p>
              <h3 className="mt-2 font-grotesk text-xl font-bold">James Portal: AI Revenue Scaling Hub</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Architected and developed a complete ecosystem for social media income and revenue scaling.
              </p>
            </div>
          </div>

          <div className="mt-16">
            <p className="mb-5 text-xs uppercase tracking-[0.2em] text-muted-foreground">Skills</p>
            <div className="flex flex-wrap gap-3">
              {SKILLS.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-border px-5 py-2.5 font-grotesk text-sm font-semibold transition-colors hover:border-signal hover:text-signal sm:text-base"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-20 border-t border-border py-20 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 text-center sm:px-8">
          <Label center>Contact</Label>
          <h2 className="font-grotesk text-[clamp(2.6rem,9vw,7rem)] font-extrabold leading-[0.9] tracking-[-0.04em]">
            Let's build
            <br />
            something <span className="text-signal">big.</span>
          </h2>
          <p className="mx-auto mt-8 max-w-xl text-lg text-muted-foreground">
            Collaborations, partnerships or just a hello — my inbox on LinkedIn is always open.
          </p>
          <a
            href={LINKEDIN}
            target="_blank"
            rel="noreferrer"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-signal px-9 py-4 text-lg font-bold text-signal-foreground transition-transform hover:-translate-y-1"
          >
            <Linkedin className="h-5 w-5" /> Message me on LinkedIn
          </a>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:px-8">
          <p>© {new Date().getFullYear()} Abhishek Sharma · theabhi.life</p>
          <a href={LINKEDIN} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-signal">
            <Linkedin className="h-4 w-4" /> linkedin.com/in/coderrabhi
          </a>
        </div>
      </footer>
    </div>
  );
}
