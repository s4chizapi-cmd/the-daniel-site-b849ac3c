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

const LazySection = ({ anchorId, children }: { anchorId?: string; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState(false);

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
      { rootMargin: "800px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldRender]);

  return (
    <div ref={ref} id={shouldRender ? undefined : anchorId} className="min-h-4">
      {shouldRender ? <Suspense fallback={<SectionFallback />}>{children}</Suspense> : null}
    </div>
  );
};

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <LazySection anchorId="courses">
        <Courses />
      </LazySection>
      <LazySection anchorId="products">
        <Products />
      </LazySection>
      <LazySection anchorId="live-classes">
        <LiveClasses />
      </LazySection>
      <LazySection anchorId="vault">
        <RecordedVideos />
      </LazySection>
      <LazySection anchorId="videos">
        <YouTubeSection />
      </LazySection>
      <LazySection anchorId="contact">
        <Footer />
      </LazySection>
    </div>
  );
};

export default Index;
