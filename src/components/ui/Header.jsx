import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const Header = () => {
  const location = useLocation();
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const primaryNavItems = [
    { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: 'BarChart3' },
    { id: 'contacts', label: 'Contacts', path: '/contacts-management', icon: 'Users' },
    { id: 'templates', label: 'Templates', path: '/call-templates', icon: 'FileText' },
    { id: 'history', label: 'Call History', path: '/call-history', icon: 'Clock' },
  ];

  const secondaryNavItems = [
    { id: 'settings', label: 'Admin Settings', path: '/admin-settings', icon: 'Settings' },
  ];

  const isActivePath = (path) => location.pathname === path;

  const handleNavigation = (path) => {
    window.location.href = path;
  };

  const toggleMoreMenu = () => {
    setIsMoreMenuOpen(!isMoreMenuOpen);
  };

  return (
    <header >
      
    </header>
  );
};

export default Header;