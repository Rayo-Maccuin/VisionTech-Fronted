import { Navigate } from 'react-router-dom';
import authService from '../services/authService';
import roleService from '../services/roleService';

const ProtectedRoute = ({ element, requiredRole, requiredPermission }) => {
  const user = authService.getCurrentUser();
  const isAuthenticated = authService.isAuthenticated();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Si se requiere un rol específico
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  // Si se requiere un permiso específico
  if (requiredPermission && !roleService.userHasPermission(user, requiredPermission)) {
    return <Navigate to="/" replace />;
  }

  return element;
};

export default ProtectedRoute;
