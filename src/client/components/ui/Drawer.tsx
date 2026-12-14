import { useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { IconButton } from "./IconButton";

export interface DrawerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Drawer({ open, title, onClose, children }: DrawerProps) {
  const drawerRef = useRef<HTMLElement>(null);
  useFocusTrap(drawerRef, open, onClose);

  if (!open) return null;

  return (
    <div
      className="ss-drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        ref={drawerRef}
        tabIndex={-1}
        className="ss-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="ss-drawer__header">
          <h2 className="ss-drawer__title">{title}</h2>
          <IconButton label="Close panel" onClick={onClose}>
            <X size={16} aria-hidden="true" />
          </IconButton>
        </div>
        <div className="ss-drawer__body">{children}</div>
      </aside>
    </div>
  );
}
