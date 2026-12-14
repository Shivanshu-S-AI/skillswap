import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { isFinePointer, prefersReducedMotion } from "../motion/gsap";

export interface MagneticClayOptions {
  enabled?: boolean;
  maxPull?: number;
  innerPull?: number;
}

/**
 * Attaches soft polymer-clay magnetic pull + thumb-press squash/rebound
 * physics to a button or CTA link on fine-pointer desktop devices.
 */
export function useMagneticClay(
  ref: RefObject<HTMLElement | null>,
  { enabled = true, maxPull = 6, innerPull = 3 }: MagneticClayOptions = {}
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || prefersReducedMotion() || !isFinePointer()) {
      return;
    }

    const inner = el.querySelector<HTMLElement>("[data-magnetic-inner]");

    const xTo = gsap.quickTo(el, "x", { duration: 0.32, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.32, ease: "power3.out" });
    const innerXTo = inner
      ? gsap.quickTo(inner, "x", { duration: 0.28, ease: "power3.out" })
      : null;
    const innerYTo = inner
      ? gsap.quickTo(inner, "y", { duration: 0.28, ease: "power3.out" })
      : null;

    const handleMove = (e: PointerEvent) => {
      if ((el as HTMLButtonElement).disabled) return;
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      xTo(nx * maxPull * 2);
      yTo(ny * maxPull * 2);
      if (innerXTo && innerYTo) {
        innerXTo(nx * innerPull * 2);
        innerYTo(ny * innerPull * 2);
      }
    };

    const handleDown = () => {
      if ((el as HTMLButtonElement).disabled) return;
      gsap.to(el, {
        scaleX: 1.04,
        scaleY: 0.93,
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const handleUp = () => {
      gsap.to(el, {
        scaleX: 1,
        scaleY: 1,
        duration: 0.52,
        ease: "elastic.out(1.15, 0.38)",
        overwrite: "auto",
      });
    };

    const handleLeave = () => {
      xTo(0);
      yTo(0);
      innerXTo?.(0);
      innerYTo?.(0);
      gsap.to(el, {
        scaleX: 1,
        scaleY: 1,
        duration: 0.48,
        ease: "elastic.out(1, 0.45)",
        overwrite: "auto",
      });
    };

    el.addEventListener("pointermove", handleMove);
    el.addEventListener("pointerdown", handleDown);
    el.addEventListener("pointerup", handleUp);
    el.addEventListener("pointerleave", handleLeave);

    return () => {
      el.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerdown", handleDown);
      el.removeEventListener("pointerup", handleUp);
      el.removeEventListener("pointerleave", handleLeave);
      gsap.killTweensOf(el);
      if (inner) gsap.killTweensOf(inner);
      gsap.set(el, { clearProps: "x,y,scaleX,scaleY" });
      if (inner) gsap.set(inner, { clearProps: "x,y" });
    };
  }, [ref, enabled, maxPull, innerPull]);
}
