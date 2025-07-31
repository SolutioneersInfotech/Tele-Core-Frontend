import React, { useState, useEffect } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const SessionManagement = () => {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    setIsLoading(true);
    try {
      // Mock session data - in real app, fetch from API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockSessions = [
        {
          id: 'session_1',
          device: 'Chrome on Windows',
          location: 'New York, NY',
          ipAddress: '192.168.1.100',
          lastActive: new Date(Date.now() - 900000).toISOString(), // 15 minutes ago
          isCurrent: true,
          browser: 'Chrome 120.0.0',
          os: 'Windows 11'
        },
        {
          id: 'session_2',
          device: 'Safari on iPhone',
          location: 'New York, NY',
          ipAddress: '192.168.1.101',
          lastActive: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          isCurrent: false,
          browser: 'Safari 17.0',
          os: 'iOS 17.1'
        },
        {
          id: 'session_3',
          device: 'Firefox on macOS',
          location: 'San Francisco, CA',
          ipAddress: '10.0.0.50',
          lastActive: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
          isCurrent: false,
          browser: 'Firefox 120.0',
          os: 'macOS 14.0'
        }
      ];
      
      setSessions(mockSessions);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const terminateSession = async (sessionId) => {
    if (window.confirm('Are you sure you want to terminate this session?')) {
      try {
        // Mock API call to terminate session
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setSessions(sessions.filter(s => s.id !== sessionId));
        alert('Session terminated successfully!');
      } catch (error) {
        console.error('Failed to terminate session:', error);
        alert('Failed to terminate session. Please try again.');
      }
    }
  };

  const terminateAllOtherSessions = async () => {
    if (window.confirm('Are you sure you want to terminate all other sessions? This will log you out from all other devices.')) {
      try {
        // Mock API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setSessions(sessions.filter(s => s.isCurrent));
        alert('All other sessions terminated successfully!');
      } catch (error) {
        console.error('Failed to terminate sessions:', error);
        alert('Failed to terminate sessions. Please try again.');
      }
    }
  };

  const getDeviceIcon = (device) => {
    if (device.includes('iPhone') || device.includes('iOS')) return 'Smartphone';
    if (device.includes('Android')) return 'Smartphone';
    if (device.includes('iPad')) return 'Tablet';
    if (device.includes('macOS') || device.includes('Mac')) return 'Laptop';
    if (device.includes('Windows')) return 'Monitor';
    return 'Monitor';
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading sessions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Session Management
          </h2>
          <p className="text-muted-foreground">
            Monitor and manage your active sessions across devices
          </p>
        </div>
        
        {sessions.filter(s => !s.isCurrent).length > 0 && (
          <Button
            onClick={terminateAllOtherSessions}
            variant="destructive"
            iconName="LogOut"
            iconPosition="left"
          >
            Terminate All Others
          </Button>
        )}
      </div>

      {/* Sessions List */}
      <div className="space-y-4">
        {sessions.map((session) => (
          <div key={session.id} className="bg-muted rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="flex items-center justify-center w-12 h-12 bg-background rounded-lg">
                  <Icon 
                    name={getDeviceIcon(session.device)} 
                    size={24} 
                    className="text-muted-foreground" 
                  />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="font-medium text-foreground">
                      {session.device}
                    </h3>
                    {session.isCurrent && (
                      <span className="px-2 py-1 bg-success text-success-foreground text-xs font-medium rounded-full">
                        Current
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-2">
                      <Icon name="MapPin" size={14} />
                      <span>{session.location}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Icon name="Globe" size={14} />
                      <span>{session.ipAddress}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Icon name="Clock" size={14} />
                      <span>Last active: {getTimeAgo(session.lastActive)}</span>
                    </div>
                  </div>
                  
                  <div className="mt-2 text-xs text-muted-foreground">
                    <span>{session.browser} • {session.os}</span>
                  </div>
                </div>
              </div>
              
              {!session.isCurrent && (
                <Button
                  onClick={() => terminateSession(session.id)}
                  variant="outline"
                  size="sm"
                  iconName="X"
                  iconPosition="left"
                >
                  Terminate
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {sessions.length === 0 && (
        <div className="text-center py-8">
          <Icon name="Monitor" size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            No Active Sessions
          </h3>
          <p className="text-muted-foreground">
            You don't have any active sessions at the moment
          </p>
        </div>
      )}

      {/* Session Stats */}
      <div className="bg-muted rounded-lg p-6">
        <h3 className="text-lg font-medium text-foreground mb-4">
          Session Statistics
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary mb-1">
              {sessions.length}
            </div>
            <div className="text-sm text-muted-foreground">
              Total Sessions
            </div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-success mb-1">
              {sessions.filter(s => s.isCurrent).length}
            </div>
            <div className="text-sm text-muted-foreground">
              Current Session
            </div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-accent mb-1">
              {new Set(sessions.map(s => s.location)).size}
            </div>
            <div className="text-sm text-muted-foreground">
              Unique Locations
            </div>
          </div>
        </div>
      </div>

      {/* Security Notice */}
      <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Icon name="Shield" size={20} className="text-warning mt-0.5" />
          <div>
            <h4 className="font-medium text-foreground mb-1">
              Security Tip
            </h4>
            <p className="text-sm text-muted-foreground">
              Regularly review your active sessions and terminate any that you don't recognize. 
              If you notice suspicious activity, change your password immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionManagement;