import { lazy, Suspense, useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Center, Spinner } from '@chakra-ui/react';

// Config & Clients
import { trpc } from '../utils/config/trpc';
import { isRTL } from '../utils/common/languages';
import { queryClient, trpcClient } from '../utils/config/trpcConfig';

// Public Landing Page (eager for fast initial paint)
import WelcomePage from '../features/welcome/WelcomePage';

// Lazy-loaded Secondary & Admin Routes
const PrivacyPolicyPage = lazy(() => import('../features/legal/PrivacyPolicyPage'));
const TermsConditionsPage = lazy(() => import('../features/legal/TermsConditionsPage'));
const ImprintPage = lazy(() => import('../features/legal/ImprintPage'));
const ContactPage = lazy(() => import('../features/contact/ContactPage'));
const AdminApp = lazy(() => import('../admin/app/AdminApp'));

const RouteFallback = () => (
  <Center minH="100vh">
    <Spinner size="lg" color="#CE0037" thickness="3px" />
  </Center>
);

function App() {
  const { i18n } = useTranslation();

  useEffect(() => {
    const updateDirection = (lng: string) => {
      document.documentElement.dir = isRTL(lng) ? 'rtl' : 'ltr';
      document.documentElement.lang = lng;
    };

    updateDirection(i18n.language);
    i18n.on('languageChanged', updateDirection);

    return () => {
      i18n.off('languageChanged', updateDirection);
    };
  }, [i18n]);

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Public/Reporter Routes */}
              <Route path="/" element={<WelcomePage />} />
              <Route path="/patient-reporting" element={<WelcomePage />} />
              <Route path="/hcp-reporting" element={<WelcomePage />} />
              <Route path="/family-reporting" element={<WelcomePage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-conditions" element={<TermsConditionsPage />} />
              <Route path="/imprint" element={<ImprintPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Admin Sub-App (Delegated) */}
              <Route path="/admin/*" element={<AdminApp />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </QueryClientProvider>
    </trpc.Provider>
  );
}

export default App;
