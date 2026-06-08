import { lazy, Suspense, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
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
  const queryClient = useQueryClient();
  const [authChecked, setAuthChecked] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [showCourses, setShowCourses] = useState(false);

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

  // Listen for "Our Courses" nav clicks to reveal the courses section for logged-in users
  useEffect(() => {
    const onReveal = (e: Event) => {
      const id = (e as CustomEvent).detail;
      if (id === "courses") setShowCourses(true);
    };
    window.addEventListener("homepage:reveal-section", onReveal);
    // Also reveal if URL hash is #courses on load
    if (typeof window !== "undefined" && window.location.hash === "#courses") {
      setShowCourses(true);
    }
    return () => window.removeEventListener("homepage:reveal-section", onReveal);
  }, []);

  const { data: enrolledCourseIds = [] } = useQuery({
    queryKey: ["home_enrolled_course_ids", userId],
    enabled: !!userId,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchOnReconnect: "always",
    refetchInterval: userId ? 4000 : false,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enrollments")
        .select("course_id")
        .eq("user_id", userId!);
      if (error) throw error;
      return (data || []).map((row) => row.course_id);
    },
  });

  useEffect(() => {
    if (!userId) return;
    const refreshEnrollments = () => {
      queryClient.invalidateQueries({ queryKey: ["home_enrolled_course_ids", userId] });
      queryClient.invalidateQueries({ queryKey: ["home_user_enrollments", userId] });
      queryClient.invalidateQueries({ queryKey: ["user_enrollments", userId] });
    };
    window.addEventListener("focus", refreshEnrollments);
    window.addEventListener("pageshow", refreshEnrollments);
    document.addEventListener("visibilitychange", refreshEnrollments);
    return () => {
      window.removeEventListener("focus", refreshEnrollments);
      window.removeEventListener("pageshow", refreshEnrollments);
      document.removeEventListener("visibilitychange", refreshEnrollments);
    };
  }, [queryClient, userId]);

  const hasPurchased = enrolledCourseIds.length > 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {authChecked && !isLoggedIn && <Hero />}
      {authChecked && isLoggedIn && <div className="pt-24" />}
      {authChecked && isLoggedIn && hasPurchased && showCourses && (
        <MyEnrolledCourses userId={userId!} />
      )}
      <Courses userId={userId} enrolledCourseIds={enrolledCourseIds} />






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
