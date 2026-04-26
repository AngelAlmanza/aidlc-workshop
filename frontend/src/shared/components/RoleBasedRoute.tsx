import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types';
import type { Role as RoleType } from '@/types';

const DEFAULT_ROUTES: Record<RoleType, string> = {
  [Role.EMPLOYEE]: '/campaigns',
  [Role.PANEL_MEMBER]: '/evaluation',
  [Role.ADMIN]: '/admin/users',
};

interface RoleBasedRouteProps {
  allowedRoles: RoleType[];
}

export default function RoleBasedRoute({ allowedRoles }: RoleBasedRouteProps) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    const fallback = user ? DEFAULT_ROUTES[user.role] : '/login';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
