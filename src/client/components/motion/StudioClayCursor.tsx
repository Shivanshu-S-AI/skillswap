import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useLocation } from "react-router";
import { isFinePointer, prefersReducedMotion } from "../../motion/gsap";

type CursorMode = "default" | "magnetic" | "inspect" | "character";

/**
 * Unobtrusive desktop-only clay studio light-ring follower.
 * Preserves the native OS cursor arrow while adding subtle tactile feedback:
 * - Warm clay halo around magnetic CTAs
 * - Compact terracotta "Inspect ↗" pill when hovering offer cards
 * - Compact cobalt "Select" pill on character cards
 * - Thumb-press pinch animation on pointerdown
 */
export function StudioClayCursor() {
  const location = useLocation();
  const followerRef = useRef<HTMLDivElement>(null);
  const [enabled] = useState(() => !prefersReducedMotion() && isFinePointer());
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const modeRef = useRef<CursorMode>("default");

  // Reset cursor mode cleanly whenever route changes
  useEffect(() => {
    modeRef.current = "default";
    setMode("default");
  }, [location.pathname]);

  useEffect(() => {
    const el = followerRef.current;
    if (!enabled || !el) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.2, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.2, ease: "power3.out" });

    let hasShown = false;

    const resolveMode = (target: EventTarget | null): CursorMode => {
      if (!(target instanceof HTMLElement)) return "default";
      const match = target.closest<HTMLElement>("[data-cursor]");
      const value = match?.dataset.cursor;
      if (value === "magnetic" || value === "inspect" || value === "character") {
        return value;
      }
      return "default";
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!hasShown) {
        hasShown = true;
        gsap.set(el, { x: e.clientX, y: e.clientY });
        setVisible(true);
      } else {
        xTo(e.clientX);
        yTo(e.clientY);
      }

      const nextMode = resolveMode(e.target);
      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
    };

    const handleDown = () => {
      gsap.to(el, {
        scale: 0.72,
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const handleUp = () => {
      gsap.to(el, {
        scale: 1,
        duration: 0.38,
        ease: "back.out(2)",
        overwrite: "auto",
      });
    };

    const handleLeaveWindow = () => {
      hasShown = false;
      setVisible(false);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", handleLeaveWindow);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      document.documentElement.removeEventListener("mouseleave", handleLeaveWindow);
      gsap.killTweensOf(el);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={followerRef}
      aria-hidden="true"
      className={`ss-clay-cursor ss-clay-cursor--${mode} ${visible ? "is-visible" : ""}`.trim()}
    >
      {mode === "inspect" && <span className="ss-clay-cursor__label">Inspect ↗</span>}
      {mode === "character" && <span className="ss-clay-cursor__label">Select</span>}
    </div>
  );
}
