import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { Center, Spinner } from '@chakra-ui/react';
import { supabase } from '../../utils/config/supabaseClient';

// Layout & Auth
import AdminLayout from '../features/layout/AdminLayout';
import ProtectedRoute from '../features/auth/components/ProtectedRoute';

// Lazy-loaded Admin Pages
const AdminLogin = lazy(() => import('../features/auth/pages/AdminLogin'));
const AdminResetPassword = lazy(() => import('../features/auth/pages/AdminResetPassword'));
const DashBoard = lazy(() => import('../features/dashboard/DashBoard'));
const ReportManagementPage = lazy(() => import('../features/reports/pages/ReportManagementPage'));
const NotificationsPage = lazy(() => import('../features/notifications/NotificationsPage'));
const MeddraManagementPage = lazy(() => import('../features/meddra/pages/MeddraManagementPage'));
const WhodrugManagementPage = lazy(() => import('../features/whodrug/WhodrugManagementPage'));
const CompanyManagementPage = lazy(() => import('../features/company/pages/CompanyManagementPage'));
const SystemSettings = lazy(() => import('../features/settings/pages/SystemSettings'));

const AdminFallback = () => (
  <Center minH="60vh">
    <Spinner size="lg" color="#CE0037" thickness="3px" />
  </Center>
);

/**
 * Handles redirects for password recovery hashes (#type=recovery)
 * and fires the recovery event for the admin portal.
 */
const RecoveryRedirector = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: any) => {
      if (event === "PASSWORD_RECOVERY") {
        navigate("/admin/reset-password");
      }
    });

    if (window.location.hash.includes("type=recovery")) {
      navigate("/admin/reset-password");
    }

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  return null;
};

export default function AdminApp() {
  return (
    <>
      <RecoveryRedirector />
      <Suspense fallback={<AdminFallback />}>
        <Routes>
          {/* Public Admin Routes */}
          <Route path="login" element={<AdminLogin />} />
          <Route path="reset-password" element={<AdminResetPassword />} />

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<DashBoard />} />
              <Route path="reports" element={<ReportManagementPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="meddra" element={<MeddraManagementPage />} />
              <Route path="whodrug" element={<WhodrugManagementPage />} />
              <Route path="companies" element={<CompanyManagementPage />} />
              <Route path="settings" element={<SystemSettings />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
