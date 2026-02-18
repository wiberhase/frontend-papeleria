import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/app/contexts/AuthContext';

export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  
  // Revisamos el disco duro directamente
  const hasToken = localStorage.getItem('ACCESS_TOKEN');

  // Si no está autenticado en React PERO hay un token en el disco,
  // permitimos que cargue (el AuthContext se encargará de ponerlo en true en un instante).
  if (!isAuthenticated && !hasToken) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}