import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ToastProvider } from './components/ui/ToastProvider';
import { SkeletonBlock } from './components/ui/Feedback';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const MembersPage = lazy(() =>
  import('./pages/MembersPage').then((m) => ({ default: m.MembersPage }))
);
const TrainersPage = lazy(() =>
  import('./pages/TrainersPage').then((m) => ({ default: m.TrainersPage }))
);
const StaffsPage = lazy(() =>
  import('./pages/StaffsPage').then((m) => ({ default: m.StaffsPage }))
);
const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage }))
);
const InvoicesPage = lazy(() =>
  import('./pages/InvoicesPage').then((m) => ({ default: m.InvoicesPage }))
);
const FilesPage = lazy(() =>
  import('./pages/FilesPage').then((m) => ({ default: m.FilesPage }))
);
const CheckInPage = lazy(() =>
  import('./pages/CheckInPage').then((m) => ({ default: m.CheckInPage }))
);
const SchedulePage = lazy(() =>
  import('./pages/SchedulePage').then((m) => ({ default: m.SchedulePage }))
);
const PromosPage = lazy(() =>
  import('./pages/PromosPage').then((m) => ({ default: m.PromosPage }))
);
const EquipmentsPage = lazy(() =>
  import('./pages/EquipmentsPage').then((m) => ({ default: m.EquipmentsPage }))
);
const AuditLogsPage = lazy(() =>
  import('./pages/AuditLogsPage').then((m) => ({ default: m.AuditLogsPage }))
);
const MemberPortalPage = lazy(() =>
  import('./pages/MemberPortalPage').then((m) => ({ default: m.MemberPortalPage }))
);
const MemberShopPage = lazy(() =>
  import('./pages/MemberShopPage').then((m) => ({ default: m.MemberShopPage }))
);

const STAFF_ROLES = ['Admin', 'Staff'];
const OPERATIONS_ROLES = ['Admin', 'Staff', 'Trainer'];
const ALL_AUTHENTICATED_ROLES = ['Admin', 'Staff', 'Trainer', 'Member'];

function RouteLoadingFallback() {
  return (
    <div className="min-h-dvh bg-black p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <SkeletonBlock className="h-16" />
        <div className="grid gap-4 sm:grid-cols-3">
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
        </div>
      </div>
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Admin & Staff Operations Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkin"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <CheckInPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/members"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <MembersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staffs"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <StaffsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/products"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <ProductsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/invoices"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <InvoicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/promos"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <PromosPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/files"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <FilesPage />
                </ProtectedRoute>
              }
            />

            {/* Admin, Staff & Trainer Routes */}
            <Route
              path="/trainers"
              element={
                <ProtectedRoute allowedRoles={OPERATIONS_ROLES}>
                  <TrainersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/equipments"
              element={
                <ProtectedRoute allowedRoles={OPERATIONS_ROLES}>
                  <EquipmentsPage />
                </ProtectedRoute>
              }
            />

            {/* All Authenticated Roles (Member gets member-scoped UI) */}
            <Route
              path="/schedule"
              element={
                <ProtectedRoute allowedRoles={ALL_AUTHENTICATED_ROLES}>
                  <SchedulePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal"
              element={
                <ProtectedRoute allowedRoles={ALL_AUTHENTICATED_ROLES}>
                  <MemberPortalPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/shop"
              element={
                <ProtectedRoute allowedRoles={['Member']}>
                  <MemberShopPage />
                </ProtectedRoute>
              }
            />

            {/* Admin-Only Route */}
            <Route
              path="/audit-logs"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AuditLogsPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
