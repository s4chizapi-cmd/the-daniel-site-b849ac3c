import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Courses from "@/components/Courses";

const loadProducts = () => import("@/components/Products");
const loadLiveClasses = () => import("@/components/LiveClasses");
const loadRecordedVideos = () => import("@/components/RecordedVideos");
const loadYouTubeSection = () => import("@/components/YouTubeSection");
const loadFooter = () => import("@/components/Footer");

const Products = lazy(loadProducts);
const LiveClasses = lazy(loadLiveClasses);
const RecordedVideos = lazy(loadRecordedVideos);
const YouTubeSection = lazy(loadYouTubeSection);
const Footer = lazy(loadFooter);

const SectionFallback = () => (
  <div className="py-16 flex justify-center">
    <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
  </div>
);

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
      { rootMargin: "640px 0px" },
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
  useEffect(() => {
    const preloadRest = () => {
      void loadProducts();
      void loadLiveClasses();
      void loadRecordedVideos();
      void loadYouTubeSection();
      void loadFooter();
    };
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const id = idleWindow.requestIdleCallback
      ? idleWindow.requestIdleCallback(preloadRest, { timeout: 1800 })
      : globalThis.setTimeout(preloadRest, 900);
    return () => {
      if (idleWindow.cancelIdleCallback) idleWindow.cancelIdleCallback(id as number);
      else globalThis.clearTimeout(id);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <Courses />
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
