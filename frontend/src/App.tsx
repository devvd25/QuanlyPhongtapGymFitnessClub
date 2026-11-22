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
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/checkin" element={<CheckInPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/members" element={<MembersPage />} />
            <Route path="/trainers" element={<TrainersPage />} />
            <Route path="/staffs" element={<StaffsPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/invoices" element={<InvoicesPage />} />
            <Route path="/promos" element={<PromosPage />} />
            <Route path="/equipments" element={<EquipmentsPage />} />
            <Route path="/files" element={<FilesPage />} />
            <Route
              path="/portal"
              element={
                <ProtectedRoute title="Member Portal">
                  <MemberPortalPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/audit-logs"
              element={
                <ProtectedRoute allowedRoles={['Admin']} title="Audit Logs">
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
