import type { ReactNode } from "react";

export type BadgeTone =
  | "neutral"
  | "burgundy"
  | "vermilion"
  | "forest"
  | "ochre"
  | "ink";

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", children, className = "" }: BadgeProps) {
  return (
    <span className={`ss-badge ss-badge--${tone} ${className}`.trim()}>
      {children}
    </span>
  );
}
