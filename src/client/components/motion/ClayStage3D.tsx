import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { isFinePointer, prefersReducedMotion } from "../../motion/gsap";

export interface ClayStage3DProps {
  children: ReactNode;
  className?: string;
  stageClassName?: string;
  maxTilt?: number;
  ariaLabel?: string;
}

/**
 * Multi-layer 3D isometric clay diorama showcase with pointer-tracked tilt,
 * Z-plane floating parallax on `[data-clay-float]` overlays, and a warm matte
 * top-left studio spotlight. Powered by GSAP quickTo for 60fps tracking.
 */
export function ClayStage3D({
  children,
  className = "",
  stageClassName = "",
  maxTilt = 6,
  ariaLabel,
}: ClayStage3DProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const stage = stageRef.current;
    if (!outer || !stage || prefersReducedMotion() || !isFinePointer()) {
      return;
    }

    const floatEls = Array.from(
      stage.querySelectorAll<HTMLElement>("[data-clay-float]")
    );

    const rotXTo = gsap.quickTo(stage, "rotateX", {
      duration: 0.46,
      ease: "power3.out",
    });
    const rotYTo = gsap.quickTo(stage, "rotateY", {
      duration: 0.46,
      ease: "power3.out",
    });

    const floatProxies = floatEls.map((el) => {
      const depth = Number(el.dataset.clayFloat ?? "1") || 1;
      return {
        el,
        depth,
        xTo: gsap.quickTo(el, "x", { duration: 0.42, ease: "power3.out" }),
        yTo: gsap.quickTo(el, "y", { duration: 0.42, ease: "power3.out" }),
      };
    });

    const handleMove = (e: PointerEvent) => {
      const rect = outer.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const nx = px - 0.5;
      const ny = py - 0.5;

      rotXTo(-ny * maxTilt * 2);
      rotYTo(nx * maxTilt * 2);

      stage.style.setProperty("--clay-mx", `${(px * 100).toFixed(1)}%`);
      stage.style.setProperty("--clay-my", `${(py * 100).toFixed(1)}%`);
      stage.dataset.clayLit = "true";

      for (const proxy of floatProxies) {
        proxy.xTo(nx * 14 * proxy.depth);
        proxy.yTo(ny * 10 * proxy.depth);
      }
    };

    const handleLeave = () => {
      stage.dataset.clayLit = "false";
      gsap.to(stage, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.85,
        ease: "elastic.out(1, 0.45)",
        overwrite: "auto",
      });
      for (const proxy of floatProxies) {
        gsap.to(proxy.el, {
          x: 0,
          y: 0,
          duration: 0.72,
          ease: "elastic.out(1, 0.45)",
          overwrite: "auto",
        });
      }
    };

    outer.addEventListener("pointermove", handleMove);
    outer.addEventListener("pointerleave", handleLeave);

    return () => {
      outer.removeEventListener("pointermove", handleMove);
      outer.removeEventListener("pointerleave", handleLeave);
      gsap.killTweensOf(stage);
      for (const proxy of floatProxies) {
        gsap.killTweensOf(proxy.el);
      }
    };
  }, [maxTilt]);

  return (
    <div
      ref={outerRef}
      className={`ss-clay-stage-3d ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div
        ref={stageRef}
        className={`ss-clay-stage-3d__card ${stageClassName}`.trim()}
        data-ticket-front
      >
        {children}
        <span className="ss-clay-stage-3d__light" aria-hidden="true" />
      </div>
    </div>
  );
}
