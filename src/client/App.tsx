import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { AppShell } from "./components/navigation/AppShell";
import { StudioClayCursor } from "./components/motion";
import { LoadingState } from "./components/ui";
import { MemberProvider } from "./context/MemberContext";
import { ToastProvider } from "./context/ToastContext";
import { LandingPage } from "./pages/LandingPage";

const MemberSelectionPage = lazy(() =>
  import("./pages/MemberSelectionPage").then((m) => ({
    default: m.MemberSelectionPage,
  }))
);
const MarketplacePage = lazy(() =>
  import("./pages/MarketplacePage").then((m) => ({
    default: m.MarketplacePage,
  }))
);
const OfferDetailPage = lazy(() =>
  import("./pages/OfferDetailPage").then((m) => ({
    default: m.OfferDetailPage,
  }))
);
const WalletPage = lazy(() =>
  import("./pages/WalletPage").then((m) => ({ default: m.WalletPage }))
);
const SessionsPage = lazy(() =>
  import("./pages/SessionsPage").then((m) => ({ default: m.SessionsPage }))
);
const MentorDeskPage = lazy(() =>
  import("./pages/MentorDeskPage").then((m) => ({ default: m.MentorDeskPage }))
);

function RouteFallback() {
  return (
    <div className="ss-container ss-route-fallback">
      <LoadingState rows={5} label="Loading view" />
    </div>
  );
}

export function App() {
  return (
    <ToastProvider>
      <MemberProvider>
        <BrowserRouter>
          <StudioClayCursor />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/select-member" element={<MemberSelectionPage />} />

              <Route path="/app" element={<AppShell />}>
                <Route
                  index
                  element={<Navigate to="/app/marketplace" replace />}
                />
                <Route path="marketplace" element={<MarketplacePage />} />
                <Route path="offers/:offerId" element={<OfferDetailPage />} />
                <Route path="wallet" element={<WalletPage />} />
                <Route path="sessions" element={<SessionsPage />} />
                <Route path="mentor" element={<MentorDeskPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </MemberProvider>
    </ToastProvider>
  );
}
