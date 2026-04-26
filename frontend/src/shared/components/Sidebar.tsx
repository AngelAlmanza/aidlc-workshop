import { NavLink, useLocation } from 'react-router-dom';
import {
  HiHome,
  HiLightBulb,
  HiClipboardList,
  HiChartBar,
  HiStar,
  HiUsers,
  HiTag,
  HiCog,
  HiLogout,
  HiCollection,
  HiDocumentText,
} from 'react-icons/hi';
import type { IconType } from 'react-icons';
import clsx from 'clsx';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types';

interface NavItemDef {
  label: string;
  path: string;
  icon: IconType;
  roles: Role[];
}

const NAV_ITEMS: NavItemDef[] = [
  { label: 'Campaigns', path: '/campaigns', icon: HiCollection, roles: [Role.EMPLOYEE, Role.PANEL_MEMBER, Role.ADMIN] },
  { label: 'Submit Idea', path: '/ideas/submit?campaignId=campaign-3', icon: HiLightBulb, roles: [Role.EMPLOYEE] },
  { label: 'My Ideas', path: '/ideas/my', icon: HiDocumentText, roles: [Role.EMPLOYEE] },
  { label: 'Evaluation Pool', path: '/evaluation', icon: HiClipboardList, roles: [Role.PANEL_MEMBER] },
  { label: 'Dashboard', path: '/dashboard/campaign-2', icon: HiHome, roles: [Role.EMPLOYEE, Role.PANEL_MEMBER, Role.ADMIN] },
  { label: 'Leaderboard', path: '/leaderboard/campaign-1', icon: HiChartBar, roles: [Role.EMPLOYEE, Role.PANEL_MEMBER, Role.ADMIN] },
  { label: 'Analytics', path: '/analytics/campaign-1', icon: HiChartBar, roles: [Role.ADMIN] },
  { label: 'Recognition Wall', path: '/recognition', icon: HiStar, roles: [Role.EMPLOYEE, Role.PANEL_MEMBER, Role.ADMIN] },
  { label: 'User Management', path: '/admin/users', icon: HiUsers, roles: [Role.ADMIN] },
  { label: 'Categories', path: '/admin/categories', icon: HiTag, roles: [Role.ADMIN] },
  { label: 'Settings', path: '/admin/settings', icon: HiCog, roles: [Role.ADMIN] },
];

interface SidebarProps {
  onNavClick?: () => void;
}

export default function Sidebar({ onNavClick }: SidebarProps) {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const filteredItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <nav
      data-testid="sidebar"
      className="w-64 bg-white border-r border-gray-200 flex flex-col h-full"
    >
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-lg font-bold text-primary-700">Ideation Portal</h1>
      </div>

      <ul className="flex-1 overflow-y-auto py-2">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const pathWithoutQuery = item.path.split('?')[0];
          const isActive = location.pathname === pathWithoutQuery;
          return (
            <li key={item.path}>
              <NavLink
                to={item.path}
                onClick={onNavClick}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                className={clsx(
                  'flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {item.label}
              </NavLink>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-sm font-semibold text-primary-700">
            {user.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
            <span
              className={clsx(
                'inline-block text-xs px-1.5 py-0.5 rounded font-medium',
                user.role === Role.ADMIN && 'bg-red-100 text-red-700',
                user.role === Role.PANEL_MEMBER && 'bg-green-100 text-green-700',
                user.role === Role.EMPLOYEE && 'bg-blue-100 text-blue-700',
              )}
            >
              {user.role.replace('_', ' ')}
            </span>
          </div>
        </div>
        <button
          onClick={logout}
          data-testid="logout-button"
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-md transition-colors"
        >
          <HiLogout className="h-4 w-4" />
          Logout
        </button>
      </div>
    </nav>
  );
}
