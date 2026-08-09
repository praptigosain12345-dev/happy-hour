import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SiteHeader } from './components/SiteHeader';
import { useApp } from './context/AppContext';
import { AddHappyHour } from './pages/AddHappyHour';
import { EarnPoints } from './pages/EarnPoints';
import { Explore } from './pages/Explore';
import { MapPage } from './pages/MapPage';
import { Onboarding } from './pages/Onboarding';
import { Paywall } from './pages/Paywall';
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
];

function RequireArea({ children }: { children: React.ReactNode }) {
  const { selectedArea, hasGtaAccess } = useApp();
  if (!selectedArea) return <Navigate to="/" replace />;
  if (selectedArea === 'Whole GTA' && !hasGtaAccess) {
    return <Navigate to="/paywall" replace />;
  }
  return children;
}

export default function App() {
  const location = useLocation();
  const showHeader = HEADER_ROUTES.some(
    (r) => location.pathname === r || location.pathname.startsWith(`${r}/`)
  );

  return (
    <div className="site">
      {showHeader && <SiteHeader />}
      <main className="site-main">
        <Routes>
          <Route path="/" element={<Onboarding />} />
          <Route path="/paywall" element={<Paywall />} />
          <Route
            path="/explore"
            element={
              <RequireArea>
                <Explore />
              </RequireArea>
            }
          />
          <Route
            path="/map"
            element={
              <RequireArea>
                <MapPage />
              </RequireArea>
            }
          />
          <Route
            path="/quests"
            element={
              <RequireArea>
                <Quests />
              </RequireArea>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireArea>
                <Profile />
              </RequireArea>
            }
          />
          <Route
            path="/earn"
            element={
              <RequireArea>
                <EarnPoints />
              </RequireArea>
            }
          />
          <Route
            path="/rewards"
            element={
              <RequireArea>
                <Rewards />
              </RequireArea>
            }
          />
          <Route
            path="/add"
            element={
              <RequireArea>
                <AddHappyHour />
              </RequireArea>
            }
          />
          <Route
            path="/venue/:id"
            element={
              <RequireArea>
                <VenueDetail />
              </RequireArea>
            }
          />
          <Route
            path="/venue/:id/validate"
            element={
              <RequireArea>
                <Validate />
              </RequireArea>
            }
          />
          <Route
            path="/venue/:id/edit"
            element={
              <RequireArea>
                <AddHappyHour />
              </RequireArea>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
