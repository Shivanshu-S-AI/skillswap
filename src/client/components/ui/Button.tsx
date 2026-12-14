import { useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useMagneticClay } from "../../hooks/useMagneticClay";

export type ButtonVariant = "primary" | "accent" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  magnetic?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  magnetic,
  className = "",
  type = "button",
  disabled,
  children,
  ...rest
}: ButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const enableMagnetic = (magnetic ?? variant === "primary") && !disabled;

  useMagneticClay(btnRef, { enabled: enableMagnetic });

  const sizeClass = size === "md" ? "" : `ss-btn--${size}`;
  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      data-cursor={enableMagnetic ? "magnetic" : undefined}
      className={`ss-btn ss-btn--${variant} ${sizeClass} ${className}`.trim()}
      {...rest}
    >
      <span className="ss-btn__inner" data-magnetic-inner>
        {children}
      </span>
    </button>
  );
}
