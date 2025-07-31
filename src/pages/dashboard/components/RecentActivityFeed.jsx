import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';


const RecentActivityFeed = () => {
  const activities = [
    {
      id: 1,
      type: 'call_completed',
      contact: 'Sarah Johnson',
      template: 'Product Demo',
      outcome: 'Successful',
      timestamp: new Date(Date.now() - 300000), // 5 minutes ago
      icon: 'Phone',
      color: 'success'
    },
    {
      id: 2,
      type: 'call_started',
      contact: 'Michael Chen',
      template: 'Lead Qualification',
      outcome: 'In Progress',
      timestamp: new Date(Date.now() - 600000), // 10 minutes ago
      icon: 'PhoneCall',
      color: 'primary'
    },
    {
      id: 3,
      type: 'call_completed',
      contact: 'Emily Rodriguez',
      template: 'Follow-up Call',
      outcome: 'No Answer',
      timestamp: new Date(Date.now() - 900000), // 15 minutes ago
      icon: 'PhoneOff',
      color: 'warning'
    },
    {
      id: 4,
      type: 'template_used',
      contact: 'David Wilson',
      template: 'Sales Pitch',
      outcome: 'Voicemail',
      timestamp: new Date(Date.now() - 1200000), // 20 minutes ago
      icon: 'Voicemail',
      color: 'secondary'
    },
    {
      id: 5,
      type: 'call_completed',
      contact: 'Lisa Thompson',
      template: 'Customer Survey',
      outcome: 'Successful',
      timestamp: new Date(Date.now() - 1800000), // 30 minutes ago
      icon: 'Phone',
      color: 'success'
    },
    {
      id: 6,
      type: 'call_completed',
      contact: 'Robert Davis',
      template: 'Product Demo',
      outcome: 'Declined',
      timestamp: new Date(Date.now() - 2400000), // 40 minutes ago
      icon: 'PhoneOff',
      color: 'error'
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      primary: 'bg-primary text-primary-foreground',
      success: 'bg-success text-success-foreground',
      warning: 'bg-warning text-warning-foreground',
      error: 'bg-error text-error-foreground',
      secondary: 'bg-secondary text-secondary-foreground'
    };
    return colors[color] || colors.primary;
  };

  const getOutcomeColor = (outcome) => {
    const colors = {
      'Successful': 'text-success',
      'In Progress': 'text-primary',
      'No Answer': 'text-warning',
      'Voicemail': 'text-secondary',
      'Declined': 'text-error'
    };
    return colors[outcome] || 'text-muted-foreground';
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.location.href = '/call-history'}
        >
          View All
        </Button>
      </div>
      
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start space-x-4 p-3 hover:bg-muted rounded-lg transition-colors duration-200">
            <div className={`p-2 rounded-full ${getColorClasses(activity.color)} flex-shrink-0`}>
              <Icon name={activity.icon} size={16} />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground truncate">
                  {activity.contact}
                </p>
                <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                  {formatTimeAgo(activity.timestamp)}
                </span>
              </div>
              
              <p className="text-sm text-muted-foreground mt-1">
                Used template: <span className="font-medium">{activity.template}</span>
              </p>
              
              <div className="flex items-center mt-2">
                <span className="text-xs text-muted-foreground mr-2">Outcome:</span>
                <span className={`text-xs font-medium ${getOutcomeColor(activity.outcome)}`}>
                  {activity.outcome}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Last updated:</span>
          <span className="text-foreground font-medium">
            {new Date().toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RecentActivityFeed;