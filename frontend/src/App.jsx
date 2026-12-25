// File: App.jsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Environment from './pages/Environment';
import BiodiversityPerformance from './pages/BiodiversityPerformance';
import AdminBiodiversityView from './components/AdminBiodiversityView';
import RenewableEnergy from './pages/RenewableEnergy';
import NonRenewableEnergy from './pages/NonRenewableEnergy';
import EnvironmentalIncidents from './pages/EnvironmentalIncidents';
import Water from './pages/Water';
import Waste from './pages/Waste';
import GhgEmissions from './pages/GhgEmissions';
import HumanResource from './pages/HumanResource';
import Marketing from './pages/Marketing';
import Procurement from './pages/Procurement';
import Travel from './pages/Travel';

const USER_START_PATH =
  '/environment/biodiversity-performance?type=tree-planting';
const ADMIN_START_PATH = '/admin/biodiversity';

function readAuthSession() {
  if (typeof window === 'undefined') {
    return { token: null, user: null };
  }

  try {
    const token =
      localStorage.getItem('qhse_token') || sessionStorage.getItem('qhse_token');
    const rawUser =
      localStorage.getItem('qhse_user') || sessionStorage.getItem('qhse_user');
    const user = rawUser ? JSON.parse(rawUser) : null;
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

function useAuthSession() {
  const [session, setSession] = useState(() => readAuthSession());

  useEffect(() => {
    const sync = () => setSession(readAuthSession());
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('qhse-auth-change', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('qhse-auth-change', sync);
    };
  }, []);

  return session;
}

function getRoleHomePath(user) {
  const role = String(user?.role || '').toLowerCase();
  return role === 'admin' ? ADMIN_START_PATH : USER_START_PATH;
}

function ProtectedRoute({ children, allowedRoles }) {
  const { token, user } = useAuthSession();

  if (!user && !token) {
    return <Navigate to="/login" replace />;
  }

  const role = String(user?.role || '').toLowerCase();
  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return <Navigate to={getRoleHomePath(user)} replace />;
  }

  return children;
}

function PublicAuthRoute({ children }) {
  const { token, user } = useAuthSession();

  if (user && token) {
    return <Navigate to={getRoleHomePath(user)} replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <PublicAuthRoute>
              <Login />
            </PublicAuthRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicAuthRoute>
              <Login />
            </PublicAuthRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicAuthRoute>
              <Register />
            </PublicAuthRoute>
          }
        />

        <Route
          path="/admin/biodiversity"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminBiodiversityView />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <HumanResource />
            </ProtectedRoute>
          }
        />
        <Route
          path="/marketing"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <Marketing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/procurement"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <Procurement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/travel"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <Travel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/environment"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <Environment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/environment/biodiversity-performance"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <BiodiversityPerformance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/environment/renewable-energy"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <RenewableEnergy />
            </ProtectedRoute>
          }
        />
        <Route
          path="/environment/non-renewable-energy"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <NonRenewableEnergy />
            </ProtectedRoute>
          }
        />
        <Route
          path="/environment/ghg-emissions"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <GhgEmissions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/environment/environmental-incidents"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <EnvironmentalIncidents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/environment/water"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <Water />
            </ProtectedRoute>
          }
        />
        <Route
          path="/environment/waste"
          element={
            <ProtectedRoute allowedRoles={['admin', 'user']}>
              <Waste />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}