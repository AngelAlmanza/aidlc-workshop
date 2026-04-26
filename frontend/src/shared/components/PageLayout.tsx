import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { HiMenu } from 'react-icons/hi';
import Sidebar from './Sidebar';
import SidebarOverlay from './SidebarOverlay';

export default function PageLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64">
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      <SidebarOverlay isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 flex items-center gap-4 bg-white border-b border-gray-200 px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            data-testid="mobile-menu-button"
            className="p-1.5 text-gray-600 hover:text-gray-900 rounded-md hover:bg-gray-100"
            aria-label="Open sidebar"
          >
            <HiMenu className="h-6 w-6" />
          </button>
          <span className="text-lg font-bold text-primary-700">Ideation Portal</span>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
