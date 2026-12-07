import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const primaryNavItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/readings', label: 'Glucose Readings', icon: Activity },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
];

const accountNavItems = [
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    showToast('You have been logged out.', 'success');
    navigate('/login');
  };

  const renderNavItem = ({ to, label, icon: Icon }, onNavigate, isMobile) => (
    <NavLink
      key={to}
      to={to}
      onClick={onNavigate}
      className={({ isActive }) => {
        if (isMobile) {
          return `flex items-center gap-3 rounded-full px-4 py-3 text-sm font-medium transition-colors ${
            isActive
              ? 'bg-[#F0F6F6] text-[#22322F] font-semibold shadow-sm'
              : 'text-white/90 hover:bg-white/10 hover:text-white'
          }`;
        }

        return `flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
          isActive
            ? 'sidebar-nav-active font-semibold'
            : 'rounded-l-full mr-3 rounded-r-full text-white/90 hover:bg-white/10 hover:text-white'
        }`;
      }}
    >
      {({ isActive }) => (
        <>
          <Icon
            className={`h-5 w-5 shrink-0 ${
              isActive ? 'text-[#17544D]' : 'text-white/90'
            }`}
          />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );

  const renderNavLinks = (onNavigate, isMobile = false) => (
    <nav
      className={isMobile ? 'space-y-2 px-3' : 'space-y-2 pl-4 pr-0'}
      aria-label="Main navigation"
    >
      {primaryNavItems.map((item) => renderNavItem(item, onNavigate, isMobile))}
      <div
        className={
          isMobile
            ? 'my-3 border-t border-white/15'
            : 'my-3 mr-4 border-t border-white/15'
        }
      />
      {accountNavItems.map((item) => renderNavItem(item, onNavigate, isMobile))}
    </nav>
  );

  const renderSidebarFooter = () => (
    <div className="border-t border-white/15 px-4 py-4">
      <div className="flex items-center justify-between gap-2.5 rounded-2xl bg-white/10 px-3 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4CC9A7] text-xs font-bold text-[#17544D]">
            {(user?.name || 'U').trim().charAt(0).toUpperCase()}
          </span>
          <p className="text-sm font-semibold text-white truncate">
            {user?.name}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          title="Sign Out"
          aria-label="Sign Out"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F0F6F6] text-[#22322F] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#17544D] text-white">
        <div className="px-6 py-6 border-b border-white/15">
          <BrandLogo size="md" />
        </div>

        <div className="flex-1 py-6 overflow-y-auto">{renderNavLinks()}</div>

        {renderSidebarFooter()}
      </aside>

      {/* Mobile / Tablet Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-2 bg-[#17544D] px-4 py-3 text-white shadow-md">
        <BrandLogo size="sm" />
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="shrink-0 rounded-lg p-1.5 text-white hover:bg-white/10"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-[#22322F]/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-50 flex w-72 max-w-[82vw] flex-col bg-[#17544D] text-white shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/15">
              <BrandLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-white hover:bg-white/10"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 py-5 overflow-y-auto">
              {renderNavLinks(() => setMobileMenuOpen(false), true)}
            </div>
            {renderSidebarFooter()}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 lg:pl-64">
        <div className="mx-auto w-full max-w-6xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
