import { lazy, Suspense, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Courses from "@/components/Courses";
import MyEnrolledCourses from "@/components/MyEnrolledCourses";
import DeferredSection from "@/components/DeferredSection";
import { supabase } from "@/integrations/supabase/client";

const loadProducts = () => import("@/components/Products");
const loadCommunitySection = () => import("@/components/CommunitySection");
const loadLiveClasses = () => import("@/components/LiveClasses");
const loadRecordedVideos = () => import("@/components/RecordedVideos");
const loadYouTubeSection = () => import("@/components/YouTubeSection");
const loadFooter = () => import("@/components/Footer");

const Products = lazy(loadProducts);
const CommunitySection = lazy(loadCommunitySection);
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
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("enrollments")
        .select("course_id")
        .eq("user_id", userId);
      if (error) throw error;
      return (data || []).map((row) => row.course_id);
    },
  });


  useEffect(() => {
    if (!userId) return;
    const refreshEnrollments = (event: Event) => {
      if (document.visibilityState !== "visible") return;
      if (event.type === "pageshow" && !(event as PageTransitionEvent).persisted) return;
      // React Query handles focus/reconnect, and coalesces events using staleTime.
      queryClient.invalidateQueries({ queryKey: ["home_enrolled_course_ids", userId] });
      queryClient.invalidateQueries({ queryKey: ["home_user_enrollments", userId] });
      queryClient.invalidateQueries({ queryKey: ["user_enrollments", userId] });
    };
    window.addEventListener("pageshow", refreshEnrollments);
    return () => {
      window.removeEventListener("pageshow", refreshEnrollments);
    };
  }, [queryClient, userId]);

  const hasPurchased = enrolledCourseIds.length > 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {authChecked && !isLoggedIn && <Hero />}
      {authChecked && isLoggedIn && <div className="pt-24" />}
      {authChecked && userId && hasPurchased && showCourses && (
        <MyEnrolledCourses userId={userId} />
      )}
      <Courses userId={userId} enrolledCourseIds={enrolledCourseIds} />

      <DeferredSection id="community" placeholderClassName="min-h-[720px]">
        <Suspense fallback={<div className="min-h-[720px]" />}><CommunitySection /></Suspense>
      </DeferredSection>






      <DeferredSection id="products" placeholderClassName="min-h-[1180px]">
        <Suspense fallback={<div className="min-h-[1180px]" />}><Products /></Suspense>
      </DeferredSection>
      <DeferredSection id="live-classes" placeholderClassName="min-h-[780px]">
        <Suspense fallback={<div className="min-h-[780px]" />}><LiveClasses /></Suspense>
      </DeferredSection>
      <DeferredSection id="vault" placeholderClassName="min-h-[760px]">
        <Suspense fallback={<div className="min-h-[760px]" />}><RecordedVideos /></Suspense>
      </DeferredSection>
      <DeferredSection id="videos" placeholderClassName="min-h-[720px]">
        <Suspense fallback={<div className="min-h-[720px]" />}><YouTubeSection /></Suspense>
      </DeferredSection>
      <DeferredSection id="contact" placeholderClassName="min-h-[360px]">
        <Suspense fallback={<div className="min-h-[360px]" />}><Footer /></Suspense>
      </DeferredSection>
    </div>
  );
};

export default Index;
