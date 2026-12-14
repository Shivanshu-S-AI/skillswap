import type { ReactNode } from "react";
import { NavLink } from "react-router";

export interface NavigationItemProps {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

export function NavigationItem({ to, label, icon, end }: NavigationItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `ss-nav-item ${isActive ? "ss-nav-item--active" : ""}`.trim()
      }
    >
      <span className="ss-nav-item__icon" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
    </NavLink>
  );
}
