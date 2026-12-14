export interface LoadingStateProps {
  rows?: number;
  label?: string;
}

export function LoadingState({
  rows = 3,
  label = "Loading records",
}: LoadingStateProps) {
  return (
    <div className="ss-loading" role="status" aria-label={label}>
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="ss-skeleton"
          style={{ width: idx === 0 ? "62%" : idx % 2 === 0 ? "88%" : "100%" }}
        />
      ))}
    </div>
  );
}
