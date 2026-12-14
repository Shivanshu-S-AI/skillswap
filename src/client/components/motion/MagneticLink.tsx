import { useRef, type ReactNode } from "react";
import { Link, type LinkProps } from "react-router";
import { useMagneticClay } from "../../hooks/useMagneticClay";

export interface MagneticLinkProps extends LinkProps {
  magnetic?: boolean;
  children: ReactNode;
}

/**
 * React Router Link enhanced with SkillSwap's polymer-clay magnetic pull
 * and tactile thumb-press squash on primary CTA links.
 */
export function MagneticLink({
  magnetic = true,
  className = "",
  children,
  ...rest
}: MagneticLinkProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  useMagneticClay(linkRef, { enabled: magnetic });

  return (
    <Link
      ref={linkRef}
      className={className}
      data-cursor={magnetic ? "magnetic" : undefined}
      {...rest}
    >
      <span className="ss-btn__inner" data-magnetic-inner>
        {children}
      </span>
    </Link>
  );
}
