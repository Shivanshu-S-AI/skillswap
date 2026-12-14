import { Outlet } from "react-router";
import { MainNavigation } from "./MainNavigation";
import { MobileNavigation } from "./MobileNavigation";

export function AppShell() {
  return (
    <div className="ss-app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <MainNavigation />
      <main id="main-content" className="ss-app-main">
        <div className="ss-container">
          <Outlet />
        </div>
      </main>
      <MobileNavigation />
    </div>
  );
}
