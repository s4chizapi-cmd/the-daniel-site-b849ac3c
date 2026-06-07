import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";

const Courses = lazy(() => import("@/components/Courses"));
const Products = lazy(() => import("@/components/Products"));
const LiveClasses = lazy(() => import("@/components/LiveClasses"));
const RecordedVideos = lazy(() => import("@/components/RecordedVideos"));
const YouTubeSection = lazy(() => import("@/components/YouTubeSection"));
const Footer = lazy(() => import("@/components/Footer"));

const SectionFallback = () => (
  <div className="py-16 flex justify-center">
    <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
  </div>
);

const revealSection = (anchorId?: string) => {
  if (!anchorId || typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("homepage:reveal-section", { detail: anchorId }));
};

const LazySection = ({ anchorId, estimate, children }: { anchorId?: string; estimate: number; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (!anchorId || shouldRender) return;
    const onReveal = (event: Event) => {
      if ((event as CustomEvent<string>).detail === anchorId) setShouldRender(true);
    };
    window.addEventListener("homepage:reveal-section", onReveal);
    return () => window.removeEventListener("homepage:reveal-section", onReveal);
  }, [anchorId, shouldRender]);

  useEffect(() => {
    if (shouldRender) return;
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: "360px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldRender]);

  return (
    <div ref={ref} id={anchorId} style={{ minHeight: shouldRender ? undefined : estimate }}>
      {shouldRender ? <Suspense fallback={<SectionFallback />}>{children}</Suspense> : null}
    </div>
  );
};

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <LazySection anchorId="courses" estimate={980}>
        <Courses />
      </LazySection>
      <LazySection anchorId="products" estimate={1180}>
        <Products />
      </LazySection>
      <LazySection anchorId="live-classes" estimate={780}>
        <LiveClasses />
      </LazySection>
      <LazySection anchorId="vault" estimate={760}>
        <RecordedVideos />
      </LazySection>
      <LazySection anchorId="videos" estimate={720}>
        <YouTubeSection />
      </LazySection>
      <LazySection anchorId="contact" estimate={360}>
        <Footer />
      </LazySection>
    </div>
  );
};

export default Index;
