import heroVideo from "@/assets/hero-bg.mp4.asset.json";
import { Link } from "@/lib/router-compat";

const Hero = () => {
  return (
    <section id="home" className="relative overflow-hidden pt-32 pb-20 sm:pb-28 bg-background min-h-[88vh]">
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
        {/* Light overlay so video stays visible */}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-background" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-6 text-center">
        <p className="mb-6 text-[11px] font-semibold tracking-[0.4em] uppercase text-white/70">
          The Daniel — Private Circle
        </p>

        <h1 className="font-display text-5xl leading-[1.05] sm:text-7xl lg:text-8xl text-white font-bold">
          Built Different.
          <br />
          <span className="italic font-light text-white/90">Paid Different.</span>
        </h1>

        <p className="mt-8 max-w-md text-base sm:text-lg leading-relaxed text-white/70 font-light">
          Quiet money. Loud results.
        </p>
      </div>
    </section>
  );
};

export default Hero;
