import { ArrowRight } from "lucide-react";
import heroVideo from "@/assets/hero-bg.mp4.asset.json";


const Hero = () => {
  const scrollTo = (href: string) => {
    const id = href.startsWith("#") ? href.slice(1) : href;
    window.dispatchEvent(new CustomEvent("homepage:reveal-section", { detail: id }));
    requestAnimationFrame(() => {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <section id="home" className="relative overflow-hidden pt-32 pb-16 sm:pb-24 bg-background">
      {/* Background Video */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <video
          src={heroVideo.url}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Subtle overlay for text readability */}
        <div className="absolute inset-0 bg-background/30" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-background" />
      </div>



      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-primary/[0.05] blur-[160px] pointer-events-none z-0" />
      <div className="absolute -bottom-20 -left-20 w-[400px] h-[400px] rounded-full bg-primary/[0.03] blur-[120px] pointer-events-none z-0" />
      
      
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center px-6 sm:px-10 lg:flex-row lg:gap-20 lg:pt-12">
        {/* Text Area */}
        <div className="flex-1 text-center lg:text-left">
          <p className="mb-6 text-[13px] font-bold tracking-[0.3em] uppercase text-primary">
            — EXCLUSIVE EARNING METHODS
          </p>
          <h1 className="font-display text-[3.2rem] leading-[1.1] sm:text-7xl lg:text-8xl text-foreground font-bold">
            The Ultimate
            <br />
            <span className="text-gradient italic font-bold">Wealth Blueprint</span>
          </h1>

          <p className="mt-8 max-w-lg text-[17px] leading-relaxed text-foreground/80 lg:text-xl font-medium">
            Access top-tier earning methods, exclusive Whop strategies, and premium secrets used by industry leaders. Scale your income automatically.
          </p>

          <div className="mt-12 flex flex-col items-center gap-5 sm:flex-row lg:justify-start">
            <button
              onClick={() => scrollTo("#courses")}
              className="group flex w-full items-center justify-center gap-3 rounded-2xl bg-primary px-10 py-5 text-[15px] font-bold text-primary-foreground shadow-[0_20px_40px_-10px_rgba(255,102,0,0.3)] sm:w-auto"
            >
              Unlock Access <ArrowRight size={18} />
            </button>
            <button
              onClick={() => scrollTo("#products")}
              className="group flex w-full items-center justify-center gap-3 rounded-2xl border border-border bg-card px-10 py-5 text-[15px] font-bold text-foreground shadow-sm sm:w-auto"
            >
              View Methods
            </button>
          </div>

          {/* Luxury Stats Bar */}
          <div className="mt-20">
            <div className="h-[1px] w-full bg-muted mb-10" />
            <div className="flex items-center justify-center gap-12 lg:justify-start">
              {[
                { value: "$1M+", label: "Generated" },
                { value: "100%", label: "Working Methods" },
                { value: "Verified", label: "Results" },
              ].map((stat) => (
                <div key={stat.label} className="text-center lg:text-left">
                  <p className="font-display text-3xl text-foreground font-bold">{stat.value}</p>
                  <p className="mt-1 text-[11px] tracking-[0.2em] font-bold uppercase text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default Hero;


