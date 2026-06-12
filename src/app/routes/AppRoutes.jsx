import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Route-based Code Splitting using React.lazy
const AuthPage = React.lazy(() => import('../../pages/AuthPage').then(module => ({ default: module.AuthPage })));
const HomePage = React.lazy(() => import('../../pages/HomePage').then(module => ({ default: module.HomePage })));
const ContinentPage = React.lazy(() => import('../../pages/ContinentPage').then(module => ({ default: module.ContinentPage })));
const CountryDetailsPage = React.lazy(() => import('../../pages/CountryDetailsPage').then(module => ({ default: module.CountryDetailsPage })));
const PlaceDetailsPage = React.lazy(() => import('../../pages/PlaceDetailsPage').then(module => ({ default: module.PlaceDetailsPage })));
const FavoritesPage = React.lazy(() => import('../../pages/FavoritesPage').then(module => ({ default: module.FavoritesPage })));
const PlannerPage = React.lazy(() => import('../../pages/PlannerPage').then(module => ({ default: module.PlannerPage })));

/**
 * Navigation guardian to prevent access to dashboard for unauthenticated users
 */
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <SuspenseLoader />;
  }

  return isAuthenticated ? children : <Navigate to="/auth" replace />;
};

/**
 * Inline loading transition for suspense loads
 */
const SuspenseLoader = () => (
  <div style={loaderStyles.loaderContainer}>
    <div style={loaderStyles.spinner} />
    <span style={loaderStyles.text}>Engaging Warp Drive...</span>
  </div>
);

export const AppRoutes = () => {
  return (
    <Suspense fallback={<SuspenseLoader />}>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        
        {/* Guarded Core Pages */}
        <Route path="/" element={<PrivateRoute><HomePage /></PrivateRoute>} />
        <Route path="/continents" element={<PrivateRoute><ContinentPage /></PrivateRoute>} />
        <Route path="/countries/:id" element={<PrivateRoute><CountryDetailsPage /></PrivateRoute>} />
        <Route path="/places/:id" element={<PrivateRoute><PlaceDetailsPage /></PrivateRoute>} />
        <Route path="/favorites" element={<PrivateRoute><FavoritesPage /></PrivateRoute>} />
        <Route path="/planner" element={<PrivateRoute><PlannerPage /></PrivateRoute>} />

        {/* Fallback to Dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

const loaderStyles = {
  loaderContainer: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg-primary)',
    gap: '16px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid rgba(255, 255, 255, 0.05)',
    borderTop: '4px solid var(--accent-color)',
    borderRadius: '50%',
    animation: 'heartbeat 1s infinite ease-in-out',
  },
  text: {
    color: 'var(--text-secondary)',
    fontSize: '14px',
    fontWeight: '500',
    fontFamily: 'var(--font-heading)',
    letterSpacing: '1px',
  }
};
