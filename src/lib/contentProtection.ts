// Site-wide content protection: deters screen recording, sharing, downloading,
// and casual extraction of video / drive / storage URLs.
// Note: nothing in a browser is 100% recording-proof — a determined user with
// external tools can still capture the screen. These layers make it hard.
import { useEffect } from "react";

export function useContentProtection() {
  useEffect(() => {
    // 1. Block right-click across the site (video, images, links, iframes).
    const onContext = (e: MouseEvent) => {
      e.preventDefault();
    };

    // 2. Block common shortcuts: Save (Ctrl/Cmd+S), Print (Ctrl/Cmd+P),
    //    View Source (Ctrl+U), DevTools (F12 / Ctrl+Shift+I / Cmd+Opt+I),
    //    PrintScreen key, and Ctrl+Shift+C (inspect).
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      const ctrl = e.ctrlKey || e.metaKey;

      if (k === "PrintScreen" || k === "Print") {
        e.preventDefault();
        // Overwrite clipboard so PrintScreen capture (Windows) is invalidated.
        try {
          navigator.clipboard?.writeText("");
        } catch {}
        blackout();
        return;
      }
      if (k === "F12") {
        e.preventDefault();
        return;
      }
      if (ctrl && (k === "s" || k === "S" || k === "p" || k === "P" || k === "u" || k === "U")) {
        e.preventDefault();
        return;
      }
      if (ctrl && e.shiftKey && (k === "I" || k === "i" || k === "C" || k === "c" || k === "J" || k === "j" || k === "S" || k === "s")) {
        e.preventDefault();
        return;
      }
    };

    // 3. Blackout on blur — most screen recorders keep rolling, but this
    //    blanks the page when the user Alt-Tabs to a recorder / screenshot app.
    const onBlur = () => {
      document.documentElement.classList.add("content-blackout");
    };
    const onFocus = () => {
      document.documentElement.classList.remove("content-blackout");
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") onBlur();
      else onFocus();
    };
    const blackout = () => {
      document.documentElement.classList.add("content-blackout");
      window.setTimeout(() => {
        document.documentElement.classList.remove("content-blackout");
      }, 1500);
    };

    // 4. Block dragging any media / images (prevents drag-to-desktop saves
    //    and dragging a Drive iframe frame link).
    const onDrag = (e: DragEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      const tag = t.tagName;
      if (tag === "IMG" || tag === "VIDEO" || tag === "IFRAME" || tag === "A") {
        e.preventDefault();
      }
    };

    // 5. Block copy of media-heavy nodes (best effort — allows normal text copy).
    //    We only block when the active element is inside a protected container.
    const onCopy = (e: ClipboardEvent) => {
      const sel = window.getSelection?.();
      const node = sel?.anchorNode as HTMLElement | null;
      if (node && (node as HTMLElement).closest?.("[data-protect]")) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", onContext);
    document.addEventListener("keydown", onKey);
    document.addEventListener("dragstart", onDrag);
    document.addEventListener("copy", onCopy);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("contextmenu", onContext);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("dragstart", onDrag);
      document.removeEventListener("copy", onCopy);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
}
