import type { ReactNode } from "react";

export interface TooltipProps {
  content: string;
  children: ReactNode;
}

export function Tooltip({ content, children }: TooltipProps) {
  return (
    <span className="ss-tooltip-wrap">
      {children}
      <span className="ss-tooltip" role="tooltip">
        {content}
      </span>
    </span>
  );
}
