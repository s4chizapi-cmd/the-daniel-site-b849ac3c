import { lazy, Suspense, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Courses from "@/components/Courses";
import MyEnrolledCourses from "@/components/MyEnrolledCourses";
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
  const [userId, setUserId] = useState<string | null>(null);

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
      setUserId(session?.user?.id ?? null);
      setAuthChecked(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!mounted) return;
      setUserId(session?.user?.id ?? null);
      setAuthChecked(true);
    });
    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const isLoggedIn = !!userId;

  const { data: enrollmentCount } = useQuery({
    queryKey: ["home_enrollment_count", userId],
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async () => {
      const { count } = await supabase
        .from("enrollments")
        .select("course_id", { count: "exact", head: true })
        .eq("user_id", userId!);
      return count || 0;
    },
  });

  const hasPurchased = (enrollmentCount ?? 0) > 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {authChecked && !isLoggedIn && <Hero />}
      {authChecked && isLoggedIn && <div className="pt-24" />}
      {authChecked && isLoggedIn && hasPurchased ? (
        <MyEnrolledCourses userId={userId!} />
      ) : (
        <Courses />
      )}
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
