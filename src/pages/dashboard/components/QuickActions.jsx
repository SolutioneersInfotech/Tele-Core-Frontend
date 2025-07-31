import React from 'react';
import Button from '../../../components/ui/Button';

const QuickActions = () => {
  const actions = [
    {
      id: 'start-campaign',
      label: 'Start Campaign',
      description: 'Launch new calling campaign',
      icon: 'Phone',
      variant: 'default',
      path: '/start-call-campaign'
    },
    {
      id: 'manage-contacts',
      label: 'Manage Contacts',
      description: 'Add or edit contacts',
      icon: 'Users',
      variant: 'outline',
      path: '/contacts-management'
    },
    {
      id: 'create-template',
      label: 'Create Template',
      description: 'Design new call script',
      icon: 'FileText',
      variant: 'outline',
      path: '/call-templates'
    },
    {
      id: 'view-history',
      label: 'View History',
      description: 'Check call records',
      icon: 'Clock',
      variant: 'outline',
      path: '/call-history'
    }
  ];

  const handleAction = (path) => {
    window.location.href = path;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-card">
      <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {actions.map((action) => (
          <Button
            key={action.id}
            variant={action.variant}
            onClick={() => handleAction(action.path)}
            className="h-auto p-4 flex flex-col items-start text-left space-y-2"
            iconName={action.icon}
            iconPosition="left"
            iconSize={20}
          >
            <div className="flex items-center space-x-3 w-full">
              <div className="flex-1">
                <div className="font-medium">{action.label}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {action.description}
                </div>
              </div>
            </div>
          </Button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;