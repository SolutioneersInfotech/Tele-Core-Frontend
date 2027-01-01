import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../AppIcon';
import { logout } from '../../lib/auth';

const NAV_GROUPS = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: 'BarChart3' },
      { id: 'analytics', label: 'Analytics', path: '/analytics', icon: 'TrendingUp' },
    ],
  },
  {
    id: 'voice-ops',
    label: 'Voice Operations',
    items: [
      { id: 'agents', label: 'AI Agents', path: '/agents', icon: 'Bot' },
      { id: 'contacts', label: 'Contacts', path: '/contacts-management', icon: 'Users' },
      { id: 'templates', label: 'Call Templates', path: '/call-templates', icon: 'FileText' },
      { id: 'guided-call', label: 'Test & Outbound Call', path: '/start-call-campaign', icon: 'Phone' },
      { id: 'inbound', label: 'Inbound Calls', path: '/inbound-calls', icon: 'PhoneIncoming' },
      { id: 'campaigns', label: 'Campaigns', path: '/campaigns', icon: 'Megaphone' },
      { id: 'history', label: 'Call History', path: '/call-history', icon: 'Clock' },
    ],
  },
  {
    id: 'intelligence',
    label: 'Customer Intelligence',
    items: [
      { id: 'leads', label: 'Leads', path: '/leads', icon: 'Target' },
      { id: 'follow-ups', label: 'Follow-ups', path: '/follow-ups', icon: 'CalendarClock' },
    ],
  },
  {
    id: 'configuration',
    label: 'Configuration',
    items: [
      { id: 'integrations', label: 'Integrations', path: '/integrations', icon: 'Webhook' },
      { id: 'automations', label: 'Automations', path: '/automations', icon: 'Workflow' },
      { id: 'developer-api', label: 'Developer API', path: '/developer-api', icon: 'KeyRound' },
      { id: 'billing', label: 'Billing & Usage', path: '/billing', icon: 'CreditCard' },
      { id: 'organization', label: 'Organization & Team', path: '/organization', icon: 'ShieldCheck' },
      { id: 'readiness', label: 'Readiness & Telephony', path: '/readiness', icon: 'CheckCircle2' },
      { id: 'system-health', label: 'System Health', path: '/system-health', icon: 'Activity' },
      { id: 'onboarding', label: 'Setup Wizard', path: '/onboarding', icon: 'Sparkles' },
      { id: 'beta-feedback', label: 'Feedback & Beta', path: '/beta-feedback', icon: 'MessageSquare' },
      { id: 'settings', label: 'AI & System Settings', path: '/admin-settings', icon: 'Settings' },
      { id: 'profile', label: 'Account & Session', path: '/user-profile', icon: 'User' },
    ],
  },
];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState({});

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

  const toggleGroup = (groupId) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const isActivePath = (path) => location.pathname === path;

  const handleNavigation = (path) => {
    navigate(path);
    setIsMobileOpen(false);
  };

  return (
    <>
      <button
        type="button"
        aria-label="Open navigation menu"
        onClick={() => setIsMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 p-2 rounded-lg bg-card border border-border shadow-sm text-foreground"
      >
        <Icon name="Menu" size={20} />
      </button>

      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full bg-card border-r border-border shadow-card z-50 transition-all duration-300 ease-in-out flex flex-col ${
          isCollapsed ? 'w-16' : 'w-64'
        } ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-border">
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => handleNavigation('/dashboard')}
              className="flex items-center gap-2 font-semibold text-foreground"
            >
              <img src="/logo.svg" alt="TeleAI" className="w-8 h-8 rounded-full" />
              <span>TeleAI</span>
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

        <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
          {NAV_GROUPS.map((group) => {
            const groupClosed = Boolean(collapsedGroups[group.id]) && !isCollapsed;
            return (
              <div key={group.id} className="space-y-1">
                {!isCollapsed && (
                  <div className="w-full flex items-center justify-between px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <span>{group.label}</span>
                    <button
                      type="button"
                      aria-label={groupClosed ? 'Expand section' : 'Collapse section'}
                      onClick={() => toggleGroup(group.id)}
                      className="p-0.5 rounded hover:bg-muted hover:text-foreground"
                    >
                      <Icon name={groupClosed ? 'ChevronRight' : 'ChevronDown'} size={13} />
                    </button>
                  </div>
                )}
                {!groupClosed &&
                  group.items.map((item) => {
                    const active = isActivePath(item.path);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        title={isCollapsed ? item.label : undefined}
                        onClick={() => handleNavigation(item.path)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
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
              </div>
            );
          })}
        </nav>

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
