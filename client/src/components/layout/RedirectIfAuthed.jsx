import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function RedirectIfAuthed() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.onboardingCompleted ? '/app/dashboard' : '/onboarding/details'} replace />;
  return <Outlet />;
}
