import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { isFinePointer, prefersReducedMotion } from "../../motion/gsap";

export interface ClayTiltCardProps {
  as?: "article" | "div";
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  cursorMode?: "inspect" | "character" | "default";
  staggerItem?: boolean;
}

/**
 * Tactile clay card with restrained 3D tilt, counter-shifted miniature depth
 * on `[data-clay-depth]` artwork, warm matte sheen tracking, and elastic
 * squash-and-rebound feedback on press.
 */
export function ClayTiltCard({
  as = "article",
  children,
  className = "",
  maxTilt = 3.5,
  cursorMode = "default",
  staggerItem = false,
}: ClayTiltCardProps) {
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || prefersReducedMotion() || !isFinePointer()) {
      return;
    }

    const depthEls = Array.from(
      card.querySelectorAll<HTMLElement>("[data-clay-depth]")
    );

    const rotXTo = gsap.quickTo(card, "rotateX", {
      duration: 0.42,
      ease: "power3.out",
    });
    const rotYTo = gsap.quickTo(card, "rotateY", {
      duration: 0.42,
      ease: "power3.out",
    });

    const depthProxies = depthEls.map((el) => ({
      el,
      xTo: gsap.quickTo(el, "x", { duration: 0.36, ease: "power3.out" }),
      yTo: gsap.quickTo(el, "y", { duration: 0.36, ease: "power3.out" }),
    }));

    const handleMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const nx = px - 0.5;
      const ny = py - 0.5;

      rotXTo(-ny * maxTilt * 2);
      rotYTo(nx * maxTilt * 2);

      card.style.setProperty("--clay-mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--clay-my", `${(py * 100).toFixed(1)}%`);
      card.dataset.clayLit = "true";

      for (const proxy of depthProxies) {
        proxy.xTo(-nx * 8);
        proxy.yTo(-ny * 8);
      }
    };

    const handleDown = (e: PointerEvent) => {
      // Avoid squashing the whole card when pressing a nested primary button
      if ((e.target as HTMLElement).closest("button")) return;
      card.dataset.clayPressed = "true";
      gsap.to(card, {
        scaleX: 1.014,
        scaleY: 0.986,
        duration: 0.14,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const handleUp = () => {
      if (card.dataset.clayPressed !== "true") return;
      card.dataset.clayPressed = "false";
      gsap.to(card, {
        scaleX: 1,
        scaleY: 1,
        duration: 0.48,
        ease: "elastic.out(1, 0.45)",
        overwrite: "auto",
      });
    };

    const handleLeave = () => {
      card.dataset.clayLit = "false";
      card.dataset.clayPressed = "false";
      rotXTo(0);
      rotYTo(0);
      gsap.to(card, {
        scaleX: 1,
        scaleY: 1,
        duration: 0.55,
        ease: "elastic.out(1, 0.45)",
        overwrite: "auto",
      });
      for (const proxy of depthProxies) {
        proxy.xTo(0);
        proxy.yTo(0);
      }
    };

    card.addEventListener("pointermove", handleMove);
    card.addEventListener("pointerdown", handleDown);
    card.addEventListener("pointerup", handleUp);
    card.addEventListener("pointerleave", handleLeave);

    return () => {
      card.removeEventListener("pointermove", handleMove);
      card.removeEventListener("pointerdown", handleDown);
      card.removeEventListener("pointerup", handleUp);
      card.removeEventListener("pointerleave", handleLeave);
      gsap.killTweensOf(card);
      for (const proxy of depthProxies) {
        gsap.killTweensOf(proxy.el);
      }
    };
  }, [maxTilt]);

  const sharedProps = {
    className: `ss-clay-tilt ${className}`.trim(),
    "data-cursor": cursorMode !== "default" ? cursorMode : undefined,
    "data-stagger-item": staggerItem ? "" : undefined,
  };

  if (as === "div") {
    return (
      <div
        ref={cardRef as React.RefObject<HTMLDivElement>}
        {...sharedProps}
      >
        {children}
        <span className="ss-clay-tilt__sheen" aria-hidden="true" />
      </div>
    );
  }

  return (
    <article
      ref={cardRef as React.RefObject<HTMLElement>}
      {...sharedProps}
    >
      {children}
      <span className="ss-clay-tilt__sheen" aria-hidden="true" />
    </article>
  );
}
