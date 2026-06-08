import { useEffect, useRef } from "react";
import heroVideo from "@/assets/hero-bg.mp4.asset.json";
import { Link } from "@/lib/router-compat";

const Hero = () => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    const tryPlay = () => {
      v.play().catch(() => {});
    };
    tryPlay();
    const onVisible = () => {
      if (document.visibilityState === "visible") tryPlay();
    };
    const onTouch = () => tryPlay();
    document.addEventListener("visibilitychange", onVisible);
    document.addEventListener("touchstart", onTouch, { once: true, passive: true });
    document.addEventListener("click", onTouch, { once: true });
    v.addEventListener("pause", tryPlay);
    v.addEventListener("stalled", tryPlay);
    v.addEventListener("canplay", tryPlay);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      document.removeEventListener("touchstart", onTouch);
      document.removeEventListener("click", onTouch);
      v.removeEventListener("pause", tryPlay);
      v.removeEventListener("stalled", tryPlay);
      v.removeEventListener("canplay", tryPlay);
    };
  }, []);

  return (
    <section id="home" className="relative overflow-hidden pt-32 pb-20 sm:pb-28 bg-background min-h-[88vh]">
      {/* Background Video */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <video
          ref={videoRef}
          src={heroVideo.url}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          // @ts-expect-error legacy webkit attr
          webkit-playsinline="true"
          // @ts-expect-error legacy attr
          x5-playsinline="true"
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

        <Link
          to="/auth"
          className="group relative mt-10 inline-flex items-center justify-center overflow-hidden rounded-full border border-white/20 bg-gradient-to-b from-white to-white/90 px-10 py-4 text-[11px] font-semibold uppercase tracking-[0.35em] text-black shadow-[0_8px_40px_-8px_rgba(255,255,255,0.4)] transition-all duration-500 hover:scale-[1.03] hover:shadow-[0_12px_50px_-8px_rgba(255,255,255,0.6)]"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          <span className="relative">Join Now</span>
        </Link>
        <p className="mt-4 text-[10px] tracking-[0.3em] uppercase text-white/40">
          Members Only · By Invitation
        </p>
      </div>
    </section>
  );
};

export default Hero;
