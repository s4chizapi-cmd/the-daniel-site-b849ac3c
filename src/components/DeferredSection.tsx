import { useEffect, useRef, useState, type ReactNode } from "react";

interface DeferredSectionProps {
  id: string;
  placeholderClassName: string;
  children: ReactNode;
}

// Mount lower-page sections near the viewport, not all at first paint.
export default function DeferredSection({ id, placeholderClassName, children }: DeferredSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const reveal = (event: Event) => {
      if ((event as CustomEvent<string>).detail === id) setReady(true);
    };
    const revealHash = () => {
      if (window.location.hash === `#${id}`) setReady(true);
    };
    revealHash();
    window.addEventListener("homepage:reveal-section", reveal);
    window.addEventListener("hashchange", revealHash);
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setReady(true);
          observer?.disconnect();
        }
      },
      { rootMargin: "500px 0px" },
    );
    if (observer) observer.observe(element);
    else setReady(true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("homepage:reveal-section", reveal);
      window.removeEventListener("hashchange", revealHash);
    };
  }, [id]);

  return <div id={id} ref={ref}>{ready ? children : <div className={placeholderClassName} aria-hidden="true" />}</div>;
}