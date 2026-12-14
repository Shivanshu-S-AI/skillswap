import type { ReactNode } from "react";

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  note?: string;
  action?: ReactNode;
  artwork?: ReactNode;
}

export function EmptyState({
  icon,
  title,
  note,
  action,
  artwork,
}: EmptyStateProps) {
  return (
    <div className="ss-empty">
      {artwork ? (
        <div className="ss-empty__artwork" aria-hidden="true">
          {artwork}
        </div>
      ) : (
        <div className="ss-empty__icon" aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className="ss-empty__title">{title}</h3>
      {note && <p className="ss-empty__note">{note}</p>}
      {action}
    </div>
  );
}
