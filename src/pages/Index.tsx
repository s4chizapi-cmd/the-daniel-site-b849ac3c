import { lazy, Suspense } from "react";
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

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <Suspense fallback={<SectionFallback />}>
        <Courses />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <Products />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <LiveClasses />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <RecordedVideos />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <YouTubeSection />
      </Suspense>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
};

export default Index;
