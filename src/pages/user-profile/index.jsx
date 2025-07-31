import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import ProfileHeader from './components/ProfileHeader';
import AccountSettings from './components/AccountSettings';
import TokenManagement from './components/TokenManagement';
import SessionManagement from './components/SessionManagement';
import SecuritySettings from './components/SecuritySettings';
import AccountDeletion from './components/AccountDeletion';

const UserProfile = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load user data from localStorage
    const userData = localStorage.getItem('user_data');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    setIsLoading(false);
  }, []);

  const tabs = [
    { id: 'profile', label: 'Profile Information', icon: 'User' },
    { id: 'account', label: 'Account Settings', icon: 'Settings' },
    { id: 'tokens', label: 'JWT Token Management', icon: 'Key' },
    { id: 'sessions', label: 'Session Management', icon: 'Monitor' },
    { id: 'security', label: 'Security', icon: 'Shield' },
    { id: 'danger', label: 'Account Deletion', icon: 'Trash2' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileHeader user={user} onUserUpdate={setUser} />;
      case 'account':
        return <AccountSettings user={user} onUserUpdate={setUser} />;
      case 'tokens':
        return <TokenManagement />;
      case 'sessions':
        return <SessionManagement />;
      case 'security':
        return <SecuritySettings />;
      case 'danger':
        return <AccountDeletion />;
      default:
        return <ProfileHeader user={user} onUserUpdate={setUser} />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>User Profile - AI TeleCaller Pro</title>
        <meta name="description" content="Manage your account settings and profile information" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        <Sidebar />
        
        <div className="lg:ml-64 pt-16">
          <div className="p-6 max-w-6xl mx-auto">
            {/* Page Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-semibold text-foreground mb-2">
                User Profile
              </h1>
              <p className="text-muted-foreground">
                Manage your account settings and security preferences
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Navigation Tabs */}
              <div className="lg:col-span-1">
                <div className="bg-card border border-border rounded-lg p-4">
                  <nav className="space-y-2">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                          activeTab === tab.id
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                        }`}
                      >
                        <i className={`lucide-${tab.icon} w-4 h-4`}></i>
                        <span className="hidden sm:block">{tab.label}</span>
                      </button>
                    ))}
                  </nav>
                </div>
              </div>

              {/* Content Area */}
              <div className="lg:col-span-3">
                <div className="bg-card border border-border rounded-lg">
                  {renderTabContent()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserProfile;