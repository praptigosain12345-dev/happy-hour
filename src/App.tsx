import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BottomNav } from './components/BottomNav';
import { SiteHeader } from './components/SiteHeader';
import { useApp } from './context/AppContext';
import { AddHappyHour } from './pages/AddHappyHour';
import { EarnPoints } from './pages/EarnPoints';
import { Explore } from './pages/Explore';
import { MapPage } from './pages/MapPage';
import { Onboarding } from './pages/Onboarding';
import { Paywall } from './pages/Paywall';
import { Planner } from './pages/Planner';
import { Profile } from './pages/Profile';
import { Quests } from './pages/Quests';
import { Rewards } from './pages/Rewards';
import { Validate } from './pages/Validate';
import { VenueDetail } from './pages/VenueDetail';

const HEADER_ROUTES = [
  '/explore',
  '/map',
  '/quests',
  '/profile',
  '/earn',
  '/rewards',
  '/add',
  '/venue',
  '/plan',
];

const BOTTOM_NAV_ROUTES = ['/explore', '/plan', '/map', '/quests', '/profile'];

function RequireAccess({ children }: { children: React.ReactNode }) {
  const { selectedArea, hasActiveAccess } = useApp();
  if (!hasActiveAccess) {
    const q = selectedArea ? `?area=${encodeURIComponent(selectedArea)}` : '';
    return <Navigate to={`/access${q}`} replace />;
  }
  if (!selectedArea) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const location = useLocation();
  const showHeader = HEADER_ROUTES.some(
    (r) => location.pathname === r || location.pathname.startsWith(`${r}/`)
  );
  const showBottomNav = BOTTOM_NAV_ROUTES.some((r) => location.pathname === r);

  return (
    <div
      className={`site${showHeader ? ' site--app' : ''}${
        showBottomNav ? ' site--tabs' : ''
      }`}
    >
      {showHeader && <SiteHeader />}
      <main className="site-main">
        <Routes>
          <Route path="/" element={<Onboarding />} />
          <Route path="/access" element={<Paywall />} />
          <Route path="/paywall" element={<Navigate to="/access" replace />} />
          <Route
            path="/explore"
            element={
              <RequireAccess>
                <Explore />
              </RequireAccess>
            }
          />
          <Route
            path="/plan"
            element={
              <RequireAccess>
                <Planner />
              </RequireAccess>
            }
          />
          <Route
            path="/map"
            element={
              <RequireAccess>
                <MapPage />
              </RequireAccess>
            }
          />
          <Route
            path="/quests"
            element={
              <RequireAccess>
                <Quests />
              </RequireAccess>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAccess>
                <Profile />
              </RequireAccess>
            }
          />
          <Route
            path="/earn"
            element={
              <RequireAccess>
                <EarnPoints />
              </RequireAccess>
            }
          />
          <Route
            path="/rewards"
            element={
              <RequireAccess>
                <Rewards />
              </RequireAccess>
            }
          />
          <Route
            path="/add"
            element={
              <RequireAccess>
                <AddHappyHour />
              </RequireAccess>
            }
          />
          <Route
            path="/venue/:id"
            element={
              <RequireAccess>
                <VenueDetail />
              </RequireAccess>
            }
          />
          <Route
            path="/venue/:id/validate"
            element={
              <RequireAccess>
                <Validate />
              </RequireAccess>
            }
          />
          <Route
            path="/venue/:id/edit"
            element={
              <RequireAccess>
                <AddHappyHour />
              </RequireAccess>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {showBottomNav && <BottomNav />}
    </div>
  );
}
