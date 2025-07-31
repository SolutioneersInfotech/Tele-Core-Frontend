import React, { useState } from 'react';
import Icon from '../../components/AppIcon';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import FloatingCTA from '../../components/ui/FloatingCTA';
import APIConfigurationTab from './components/APIConfigurationTab';
import AISettingsTab from './components/AISettingsTab';
import UserManagementTab from './components/UserManagementTab';
import SystemPreferencesTab from './components/SystemPreferencesTab';

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState('api');

  const tabs = [
    {
      id: 'api',
      label: 'API Configuration',
      icon: 'Key',
      component: APIConfigurationTab,
      description: 'Configure external service connections'
    },
    {
      id: 'ai',
      label: 'AI Settings',
      icon: 'Brain',
      component: AISettingsTab,
      description: 'Customize AI behavior and voice settings'
    },
    {
      id: 'users',
      label: 'User Management',
      icon: 'Users',
      component: UserManagementTab,
      description: 'Manage team members and permissions'
    },
    {
      id: 'system',
      label: 'System Preferences',
      icon: 'Settings',
      component: SystemPreferencesTab,
      description: 'Configure application defaults'
    }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar />
      
      <main className="lg:ml-64">
        <div className="p-6">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-2">
              <div className="flex items-center justify-center w-10 h-10 bg-primary/10 text-primary rounded-lg">
                <Icon name="Settings" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Admin Settings</h1>
                <p className="text-muted-foreground">
                  Configure system settings, API connections, and user management
                </p>
              </div>
            </div>

            {/* Breadcrumb */}
            <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
              <span>Dashboard</span>
              <Icon name="ChevronRight" size={16} />
              <span className="text-foreground font-medium">Admin Settings</span>
            </nav>
          </div>

          {/* Settings Container */}
          <div className="bg-card border border-border rounded-lg shadow-card overflow-hidden">
            {/* Tab Navigation */}
            <div className="border-b border-border">
              <nav className="flex overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-3 px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'border-primary text-primary bg-primary/5' :'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }`}
                  >
                    <Icon name={tab.icon} size={18} />
                    <div className="text-left">
                      <div>{tab.label}</div>
                      <div className="text-xs opacity-75 hidden lg:block">
                        {tab.description}
                      </div>
                    </div>
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {ActiveComponent && <ActiveComponent />}
            </div>
          </div>

          {/* System Status */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-8 h-8 bg-success/10 text-success rounded-lg">
                  <Icon name="CheckCircle" size={16} />
                </div>
                <div>
                  <div className="text-sm font-medium text-foreground">System Status</div>
                  <div className="text-xs text-success">All systems operational</div>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
                  <Icon name="Database" size={16} />
                </div>
                <div>
                  <div className="text-sm font-medium text-foreground">Database</div>
                  <div className="text-xs text-muted-foreground">Last backup: 2 hours ago</div>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-8 h-8 bg-warning/10 text-warning rounded-lg">
                  <Icon name="Shield" size={16} />
                </div>
                <div>
                  <div className="text-sm font-medium text-foreground">Security</div>
                  <div className="text-xs text-muted-foreground">SSL certificate expires in 89 days</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-6 bg-muted/30 border border-border rounded-lg p-6">
            <h3 className="text-lg font-medium text-foreground mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <button className="flex items-center space-x-3 p-4 bg-card border border-border rounded-lg hover:bg-muted/50 transition-colors">
                <Icon name="Download" size={20} className="text-primary" />
                <div className="text-left">
                  <div className="text-sm font-medium text-foreground">Backup Settings</div>
                  <div className="text-xs text-muted-foreground">Export configuration</div>
                </div>
              </button>

              <button className="flex items-center space-x-3 p-4 bg-card border border-border rounded-lg hover:bg-muted/50 transition-colors">
                <Icon name="RefreshCw" size={20} className="text-primary" />
                <div className="text-left">
                  <div className="text-sm font-medium text-foreground">Restart Services</div>
                  <div className="text-xs text-muted-foreground">Restart all services</div>
                </div>
              </button>

              <button className="flex items-center space-x-3 p-4 bg-card border border-border rounded-lg hover:bg-muted/50 transition-colors">
                <Icon name="FileText" size={20} className="text-primary" />
                <div className="text-left">
                  <div className="text-sm font-medium text-foreground">View Logs</div>
                  <div className="text-xs text-muted-foreground">System activity logs</div>
                </div>
              </button>

              <button className="flex items-center space-x-3 p-4 bg-card border border-border rounded-lg hover:bg-muted/50 transition-colors">
                <Icon name="HelpCircle" size={20} className="text-primary" />
                <div className="text-left">
                  <div className="text-sm font-medium text-foreground">Get Support</div>
                  <div className="text-xs text-muted-foreground">Contact technical support</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </main>

      <FloatingCTA />
    </div>
  );
};

export default AdminSettings;