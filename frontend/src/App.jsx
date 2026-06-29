import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Pages
import LoginAdmin from './pages/LoginAdmin';
import LoginParent from './pages/LoginParent';
import DashboardAdmin from './pages/DashboardAdmin';
import DashboardParent from './pages/DashboardParent';
import Students from './pages/Students';
import Drivers from './pages/Drivers';
import Buses from './pages/Buses';
import RoutesPage from './pages/Routes';
import Assignments from './pages/Assignments';
import LiveTracking from './pages/LiveTracking';
import Fees from './pages/Fees';
import Reports from './pages/Reports';
import NotificationsAdmin from './pages/NotificationsAdmin';
import ParentTracking from './pages/ParentTracking';
import ParentFees from './pages/ParentFees';
import ParentNotifications from './pages/ParentNotifications';

// Protected Route Security Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-navy-950">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/parent-login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex bg-navy-950 min-h-screen">
      {/* Sidebar navigation */}
      <Sidebar />
      
      {/* Main content pane */}
      <div className="flex-1 pl-64 flex flex-col h-screen overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

const AppRoutes = () => {
  const { user } = useAuth();
  
  return (
    <Routes>
      {/* Public Auth routes */}
      <Route path="/admin-login" element={user ? <Navigate to="/" replace /> : <LoginAdmin />} />
      <Route path="/parent-login" element={user ? <Navigate to="/" replace /> : <LoginParent />} />

      {/* Protected Central Dashboard (Admin vs Parent routing) */}
      <Route path="/" element={
        <ProtectedRoute allowedRoles={['admin', 'parent']}>
          {user?.role === 'admin' ? <DashboardAdmin /> : <DashboardParent />}
        </ProtectedRoute>
      } />

      {/* Admin specific pages */}
      <Route path="/students" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Students />
        </ProtectedRoute>
      } />
      <Route path="/drivers" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Drivers />
        </ProtectedRoute>
      } />
      <Route path="/buses" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Buses />
        </ProtectedRoute>
      } />
      <Route path="/routes" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <RoutesPage />
        </ProtectedRoute>
      } />
      <Route path="/assignments" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Assignments />
        </ProtectedRoute>
      } />
      <Route path="/notifications" element={
        <ProtectedRoute allowedRoles={['admin', 'parent']}>
          {user?.role === 'admin' ? <NotificationsAdmin /> : <ParentNotifications />}
        </ProtectedRoute>
      } />
      <Route path="/reports" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Reports />
        </ProtectedRoute>
      } />

      {/* Shared routes (dynamic presentation based on role) */}
      <Route path="/tracking" element={
        <ProtectedRoute allowedRoles={['admin', 'parent']}>
          {user?.role === 'admin' ? <LiveTracking /> : <ParentTracking />}
        </ProtectedRoute>
      } />
      <Route path="/fees" element={
        <ProtectedRoute allowedRoles={['admin', 'parent']}>
          {user?.role === 'admin' ? <Fees /> : <ParentFees />}
        </ProtectedRoute>
      } />

      {/* Fallback redirecting */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
