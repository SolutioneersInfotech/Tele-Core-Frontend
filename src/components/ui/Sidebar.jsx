import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const Sidebar = () => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navigationItems = [
    { 
      id: 'dashboard', 
      label: 'Dashboard', 
      path: '/dashboard', 
      icon: 'BarChart3',
      badge: null
    },
    { 
      id: 'contacts', 
      label: 'Contacts', 
      path: '/contacts-management', 
      icon: 'Users',
      badge: '2.4k'
    },
    { 
      id: 'templates', 
      label: 'Templates', 
      path: '/call-templates', 
      icon: 'FileText',
      badge: null
    },
    { 
      id: 'compaign', 
      label: 'Start Compaigns', 
      path: '/start-call-campaign', 
      icon: 'Phone',
      badge: null
    },
    { 
      id: 'history', 
      label: 'Call History', 
      path: '/call-history', 
      icon: 'Clock',
      badge: '12'
    },
    { 
      id: 'settings', 
      label: 'Admin Settings', 
      path: '/admin-settings', 
      icon: 'Settings',
      badge: null
    },
    { 
      id: 'voiceTrainer', 
      label: 'Train Calling Agent', 
      path: '/train-agent', 
      icon: 'Mic',
      badge: null
    },
  ];

  // Load sidebar state from localStorage
  useEffect(() => {
    const savedState = localStorage.getItem('sidebarCollapsed');
    if (savedState !== null) {
      setIsCollapsed(JSON.parse(savedState));
    }
  }, []);

  // Save sidebar state to localStorage
  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem('sidebarCollapsed', JSON.stringify(newState));
  };

  const toggleMobileSidebar = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  const isActivePath = (path) => location.pathname === path;

  const handleNavigation = (path) => {
    window.location.href = path;
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleMobileSidebar}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed left-0 top-0 h-full bg-card border-r border-border shadow-card z-100 transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-16' : 'w-64'
        } ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-border">
          {!isCollapsed && (
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-8 h-8 bg-primary rounded-lg">
                <Icon name="Phone" size={18} color="white" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-sm font-semibold text-foreground leading-tight">
                  AI TeleCaller Pro
                </h1>
                <span className="text-xs text-muted-foreground font-mono">
                  Professional
                </span>
              </div>
            </div>
          )}
          
          {isCollapsed && (
            <div className="flex items-center justify-center w-8 h-8 bg-primary rounded-lg mx-auto">
              <Icon name="Phone" size={18} color="white" />
            </div>
          )}

          {/* Collapse Toggle - Desktop Only */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="hidden lg:flex text-muted-foreground hover:text-foreground"
          >
            <Icon name={isCollapsed ? "ChevronRight" : "ChevronLeft"} size={16} />
          </Button>

          {/* Close Button - Mobile Only */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMobileSidebar}
            className="lg:hidden text-muted-foreground hover:text-foreground"
          >
            <Icon name="X" size={16} />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navigationItems.map((item) => (
            <div key={item.id} className="relative">
              <button
                onClick={() => handleNavigation(item.path)}
                className={`flex items-center w-full px-3 py-3 text-sm font-medium rounded-md transition-all duration-200 group ${
                  isActivePath(item.path)
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon 
                  name={item.icon} 
                  size={18} 
                  className={`${isCollapsed ? 'mx-auto' : 'mr-3'} flex-shrink-0`}
                />
                
                {!isCollapsed && (
                  <>
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge && (
                      <span className={`inline-flex items-center justify-center px-2 py-1 text-xs font-medium rounded-full ${
                        isActivePath(item.path)
                          ? 'bg-primary-foreground text-primary'
                          : 'bg-accent text-accent-foreground'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </button>

              {/* Collapsed State Badge */}
              {/* {isCollapsed && item.badge && (
                <div className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-accent text-accent-foreground text-xs font-medium rounded-full">
                  {item.badge}
                </div>
              )} */}

              {/* Tooltip for Collapsed State */}
              {isCollapsed && (
                <div className="absolute left-full top-1/2 transform -translate-y-1/2 ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-modal opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-60">
                  {item.label}
                  {item.badge && (
                    <span className="ml-2 px-1.5 py-0.5 bg-accent text-accent-foreground rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-border">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-3'}`}>
            <div className="flex items-center justify-center w-8 h-8 bg-secondary rounded-full">
              <Icon name="User" size={16} color="white" />
            </div>
            
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  Sales Manager
                </p>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <p className="text-xs text-muted-foreground">
                    Online
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleMobileSidebar}
        className="fixed top-4 left-4 z-50 lg:hidden bg-card border border-border shadow-card"
      >
        <Icon name="Menu" size={20} />
      </Button>
    </>
  );
};

export default Sidebar;