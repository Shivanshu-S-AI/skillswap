import { useEffect, type DependencyList, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isFinePointer(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return false;
  }
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * Scoped GSAP lifecycle hook that automatically cleans up all timelines
 * and ScrollTriggers on unmount and skips motion when prefers-reduced-motion is active.
 */
export function useGsapScope(
  scopeRef: RefObject<HTMLElement | null>,
  setup: (ctx: gsap.Context) => void,
  deps: DependencyList = []
) {
  useEffect(() => {
    const el = scopeRef.current;
    if (!el || prefersReducedMotion()) {
      return;
    }

    const ctx = gsap.context((self) => {
      setup(self);
    }, el);

    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Landing page hero headline + exchange ticket + stamp settlement choreography.
 */
export function runHeroMotion(container: HTMLElement) {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  const lines = container.querySelectorAll("[data-hero-line]");
  const fades = container.querySelectorAll("[data-hero-fade]");
  const backTicket = container.querySelector("[data-ticket-back]");
  const frontTicket = container.querySelector("[data-ticket-front]");
  const stamp = container.querySelector("[data-ticket-stamp]");

  if (lines.length) {
    tl.from(lines, {
      yPercent: 105,
      opacity: 0,
      duration: 0.65,
      stagger: 0.1,
    });
  }

  if (fades.length) {
    tl.from(
      fades,
      {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.08,
      },
      "-=0.35"
    );
  }

  if (backTicket) {
    tl.from(
      backTicket,
      {
        y: 26,
        opacity: 0,
        rotation: 6,
        duration: 0.55,
      },
      "-=0.45"
    );
  }

  if (frontTicket) {
    tl.from(
      frontTicket,
      {
        y: 20,
        opacity: 0,
        rotation: -1.8,
        duration: 0.55,
      },
      "-=0.4"
    );
  }

  if (stamp) {
    tl.from(
      stamp,
      {
        scale: 1.4,
        opacity: 0,
        rotation: -12,
        duration: 0.32,
        ease: "back.out(1.4)",
      },
      "-=0.18"
    );
  }

  return tl;
}

/**
 * Single-fire scroll-triggered section reveals from an already-visible default
 * so below-the-fold sections never remain stuck hidden after async layout shifts.
 */
export function runScrollReveals(container: HTMLElement) {
  const blocks = container.querySelectorAll<HTMLElement>("[data-reveal]");
  blocks.forEach((block) => {
    gsap.from(block, {
      y: 18,
      opacity: 0.15,
      duration: 0.5,
      ease: "power2.out",
      immediateRender: false,
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: block,
        start: "top 92%",
        once: true,
      },
    });
  });
}

export function refreshScrollTriggers() {
  ScrollTrigger.refresh();
}

/**
 * Restrained stagger for offer cards or list items.
 */
export function runStaggerCards(
  container: HTMLElement,
  selector = "[data-stagger-item]"
) {
  const items = container.querySelectorAll(selector);
  if (!items.length) return;
  gsap.fromTo(
    items,
    { y: 14, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.36,
      stagger: 0.045,
      ease: "power2.out",
      clearProps: "transform,opacity",
    }
  );
}

/**
 * Restrained numerical count transition for wallet credit balance.
 */
export function animateNumericCount(
  element: HTMLElement,
  target: number,
  suffix = "",
  from = 0
) {
  if (prefersReducedMotion()) {
    element.textContent = `${target}${suffix}`;
    return;
  }

  const state = { value: from };
  gsap.to(state, {
    value: target,
    duration: 0.55,
    ease: "power2.out",
    onUpdate: () => {
      element.textContent = `${Math.round(state.value)}${suffix}`;
    },
    onComplete: () => {
      element.textContent = `${target}${suffix}`;
    },
  });
}

/**
 * Tactile institutional stamp press for booking confirmation and session completion.
 */
export function animateStampConfirmation(element: HTMLElement) {
  if (prefersReducedMotion()) return;
  gsap.fromTo(
    element,
    { scale: 1.38, opacity: 0, rotation: -11 },
    {
      scale: 1,
      opacity: 1,
      rotation: -3,
      duration: 0.34,
      ease: "back.out(1.6)",
      clearProps: "scale,opacity",
    }
  );
}
