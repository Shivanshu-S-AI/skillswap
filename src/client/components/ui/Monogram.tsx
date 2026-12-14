export interface MonogramProps {
  code: string;
  accentColor?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
  imageSrc?: string;
}

export function Monogram({
  code,
  accentColor = "var(--clay-secondary)",
  size = "md",
  label,
  imageSrc,
}: MonogramProps) {
  const sizeClass = size === "md" ? "" : `ss-monogram--${size}`;
  return (
    <span
      className={`ss-monogram ${sizeClass}`.trim()}
      style={{ color: accentColor }}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={label ?? ""}
          className="ss-monogram__img"
          loading="lazy"
        />
      ) : (
        code
      )}
    </span>
  );
}
