import React, { Suspense, lazy, useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { LanguageProvider } from './context/LanguageContext';
import { ContentProvider, useContent } from './context/ContentContext';
import { trackVisitorEvent } from './services/cmsApi';
import { getBaseRoute } from './utils/i18nRoutes';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './components/Home';
import { Profile } from './components/Profile';
import { PublicationsAndOpinions } from './components/PublicationsAndOpinions';
import { ActivitiesContact } from './components/ActivitiesContact';
const AdminPortal = lazy(() =>
  import('./components/admin/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);
import { LUXURY_EASE, ScrollProgressBar } from './components/MotionPrimitives';

const RouteEffects: React.FC = () => {
  const { pathname } = useLocation();
  const { refreshContent } = useContent();
  const prevBaseRef = useRef<string>(getBaseRoute(pathname));
  useEffect(() => {
    const currentBase = getBaseRoute(pathname);
    if (prevBaseRef.current !== currentBase) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      prevBaseRef.current = currentBase;
    }
    trackVisitorEvent('page_view', pathname);
    if (!pathname.startsWith('/admin')) {
      void refreshContent();
    }
  }, [pathname, refreshContent]);
  return null;
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#FBF9F5] text-sm text-[#57534E]">
            Loading Admin Portal...
          </div>
        }
      >
        <Routes location={location}>
          <Route path="/admin" element={<AdminPortal />} />
          <Route path="/admin/*" element={<AdminPortal />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FBF9F5] text-[#141413]">
      <ScrollProgressBar />
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={getBaseRoute(location.pathname)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: LUXURY_EASE }}
          >
            <Routes location={location}>
              {/* Primary International English Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/profil" element={<Profile />} />
              <Route path="/karya" element={<PublicationsAndOpinions />} />
              <Route path="/kontak" element={<ActivitiesContact />} />

              {/* Dedicated Indonesian Language Routes */}
              <Route path="/id" element={<Home />} />
              <Route path="/id/profil" element={<Profile />} />
              <Route path="/id/karya" element={<PublicationsAndOpinions />} />
              <Route path="/id/kontak" element={<ActivitiesContact />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <ContentProvider>
          <MotionConfig reducedMotion="user">
            <RouteEffects />
            <AppShell />
          </MotionConfig>
        </ContentProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
};

export default App;
