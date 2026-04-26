import clsx from 'clsx';
import Sidebar from './Sidebar';

interface SidebarOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SidebarOverlay({ isOpen, onClose }: SidebarOverlayProps) {
  return (
    <div className="lg:hidden" data-testid="sidebar-overlay">
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onClose}
          data-testid="sidebar-backdrop"
        />
      )}

      {/* Sidebar panel */}
      <div
        className={clsx(
          'fixed left-0 inset-y-0 w-64 z-50 transform transition-transform duration-300',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <Sidebar onNavClick={onClose} />
      </div>
    </div>
  );
}
