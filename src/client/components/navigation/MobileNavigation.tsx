import { Briefcase, CalendarClock, Compass, Wallet } from "lucide-react";
import { NavLink } from "react-router";

const MOBILE_ITEMS = [
  { to: "/app/marketplace", label: "Explore", icon: Compass },
  { to: "/app/sessions", label: "Sessions", icon: CalendarClock },
  { to: "/app/wallet", label: "Wallet", icon: Wallet },
  { to: "/app/mentor", label: "Teach", icon: Briefcase },
] as const;

export function MobileNavigation() {
  return (
    <nav className="ss-mobile-nav" aria-label="Mobile navigation">
      {MOBILE_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `ss-mobile-nav__item ${isActive ? "ss-mobile-nav__item--active" : ""}`.trim()
          }
        >
          <Icon size={19} strokeWidth={2} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
