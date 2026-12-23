import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../AppIcon';
import { logout } from '../../lib/auth';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: 'BarChart3' },
    { id: 'agents', label: 'AI Agents', path: '/agents', icon: 'Bot' },
    { id: 'contacts', label: 'Contacts', path: '/contacts-management', icon: 'Users' },
    { id: 'templates', label: 'Call Templates', path: '/call-templates', icon: 'FileText' },
    { id: 'guided-call', label: 'Test & Outbound Call', path: '/start-call-campaign', icon: 'Phone' },
    { id: 'history', label: 'Call History', path: '/call-history', icon: 'Clock' },
    { id: 'settings', label: 'AI & System Settings', path: '/admin-settings', icon: 'Settings' },
    { id: 'profile', label: 'Account & Session', path: '/user-profile', icon: 'User' },
  ];

  useEffect(() => {
    const savedState = localStorage.getItem('sidebarCollapsed');
    if (savedState !== null) {
      try {
        setIsCollapsed(JSON.parse(savedState));
      } catch {
        // ignore invalid saved state
      }
    }
  }, []);

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem('sidebarCollapsed', JSON.stringify(newState));
  };

  const isActivePath = (path) => location.pathname === path;

  const handleNavigation = (path) => {
    navigate(path);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Trigger */}
      <button
        type="button"
        aria-label="Open navigation menu"
        onClick={() => setIsMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 p-2 rounded-lg bg-card border border-border shadow-sm text-foreground"
      >
        <Icon name="Menu" size={20} />
      </button>

      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full bg-card border-r border-border shadow-card z-50 transition-all duration-300 ease-in-out flex flex-col ${
          isCollapsed ? 'w-16' : 'w-64'
        } ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-border">
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => handleNavigation('/dashboard')}
              className="flex items-center gap-2 font-semibold text-foreground"
            >
              <span className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                <Icon name="Phone" size={16} />
              </span>
              <span>Tele-Core</span>
            </button>
          )}
          <button
            type="button"
            aria-label="Toggle sidebar"
            onClick={toggleSidebar}
            className="hidden lg:flex p-1.5 rounded-md hover:bg-muted text-muted-foreground"
          >
            <Icon name={isCollapsed ? 'ChevronRight' : 'ChevronLeft'} size={18} />
          </button>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-md hover:bg-muted text-muted-foreground"
          >
            <Icon name="X" size={18} />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => {
            const active = isActivePath(item.path);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigation(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon name={item.icon} size={18} />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer / Sign Out */}
        <div className="p-3 border-t border-border">
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <Icon name="LogOut" size={18} />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
