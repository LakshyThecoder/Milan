import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const PUBLIC_PATHS = ['/', '/login', '/register', '/demo', '/onboarding', '/select-agents'];

export default function AuthGuard({ children }) {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const isPublic = PUBLIC_PATHS.includes(location.pathname);

  if (!token && !isPublic) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
