import clsx from 'clsx';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types';

const ROLE_BUTTONS: { role: Role; label: string; activeClass: string }[] = [
  { role: Role.EMPLOYEE, label: 'Employee', activeClass: 'bg-blue-600' },
  { role: Role.PANEL_MEMBER, label: 'Panel Member', activeClass: 'bg-green-600' },
  { role: Role.ADMIN, label: 'Admin', activeClass: 'bg-red-600' },
];

export default function DevToolbar() {
  const { user, switchRole } = useAuth();

  if (import.meta.env.PROD) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 bg-gray-900 text-white p-2 z-50 flex items-center gap-4 text-sm"
      data-testid="dev-toolbar"
    >
      <span className="font-medium text-gray-400">
        DEV: {user ? `${user.name} (${user.role})` : 'Not logged in'}
      </span>
      <div className="flex items-center gap-2">
        {ROLE_BUTTONS.map(({ role, label, activeClass }) => (
          <button
            key={role}
            onClick={() => switchRole(role)}
            data-testid={`dev-switch-${role.toLowerCase().replace('_', '-')}`}
            className={clsx(
              'px-3 py-1 rounded text-xs font-medium transition-colors',
              user?.role === role ? activeClass : 'bg-gray-700 hover:bg-gray-600',
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
