import { lazy, Suspense, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Courses from "@/components/Courses";
import { supabase } from "@/integrations/supabase/client";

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

const Index = () => {
  const [authChecked, setAuthChecked] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    void loadProducts();
    void loadLiveClasses();
    void loadRecordedVideos();
    void loadYouTubeSection();
    void loadFooter();
  }, []);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setIsLoggedIn(!!session?.user);
      setAuthChecked(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!mounted) return;
      setIsLoggedIn(!!session?.user);
      setAuthChecked(true);
    });
    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {authChecked && !isLoggedIn && <Hero />}
      {authChecked && isLoggedIn && <div className="pt-24" />}
      <Courses />
      <Suspense fallback={<div id="products" style={{ minHeight: 1180 }} />}>
        <div id="products"><Products /></div>
      </Suspense>
      <Suspense fallback={<div id="live-classes" style={{ minHeight: 780 }} />}>
        <div id="live-classes"><LiveClasses /></div>
      </Suspense>
      <Suspense fallback={<div id="vault" style={{ minHeight: 760 }} />}>
        <div id="vault"><RecordedVideos /></div>
      </Suspense>
      <Suspense fallback={<div id="videos" style={{ minHeight: 720 }} />}>
        <div id="videos"><YouTubeSection /></div>
      </Suspense>
      <Suspense fallback={<div id="contact" style={{ minHeight: 360 }} />}>
        <div id="contact"><Footer /></div>
      </Suspense>
    </div>
  );
};

export default Index;
