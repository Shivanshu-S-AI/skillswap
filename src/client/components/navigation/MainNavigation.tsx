import { Briefcase, CalendarClock, Compass, Wallet } from "lucide-react";
import { Link } from "react-router";
import { MemberSwitcher } from "./MemberSwitcher";
import { NavigationItem } from "./NavigationItem";

export function MainNavigation() {
  return (
    <header className="ss-header">
      <div className="ss-container ss-header__inner">
        <Link to="/" className="ss-brand" aria-label="SkillSwap home">
          <span className="ss-brand__mark" aria-hidden="true">
            SS
          </span>
          <span>SkillSwap</span>
        </Link>

        <nav className="ss-nav-list ss-nav-list--desktop" aria-label="Primary">
          <NavigationItem
            to="/app/marketplace"
            label="Explore"
            icon={<Compass size={16} strokeWidth={2} />}
          />
          <NavigationItem
            to="/app/sessions"
            label="Sessions"
            icon={<CalendarClock size={16} strokeWidth={2} />}
          />
          <NavigationItem
            to="/app/wallet"
            label="Wallet"
            icon={<Wallet size={16} strokeWidth={2} />}
          />
          <NavigationItem
            to="/app/mentor"
            label="Teach"
            icon={<Briefcase size={16} strokeWidth={2} />}
          />
        </nav>

        <MemberSwitcher />
      </div>
    </header>
  );
}
