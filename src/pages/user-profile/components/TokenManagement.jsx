import React, { useState, useEffect } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const TokenManagement = () => {
  const [tokenInfo, setTokenInfo] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showToken, setShowToken] = useState(false);

  useEffect(() => {
    loadTokenInfo();
  }, []);

  const loadTokenInfo = () => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      // Mock token parsing (in real app, you'd decode the JWT)
      const mockTokenInfo = {
        token: token,
        issuedAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        expiresAt: new Date(Date.now() + 86400000).toISOString(), // 24 hours from now
        issuer: 'AI TeleCaller Pro',
        audience: 'telecaller-app',
        subject: 'user_123',
        scopes: ['read:profile', 'write:profile', 'read:contacts', 'write:contacts'],
        status: 'valid'
      };
      setTokenInfo(mockTokenInfo);
    }
  };

  const refreshToken = async () => {
    setIsRefreshing(true);
    try {
      // Simulate token refresh API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Generate new mock token
      const newToken = `mock_jwt_token_refreshed_${Date.now()}`;
      localStorage.setItem('auth_token', newToken);
      
      // Update token info
      const updatedTokenInfo = {
        ...tokenInfo,
        token: newToken,
        issuedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 86400000).toISOString(),
        status: 'valid'
      };
      setTokenInfo(updatedTokenInfo);
      
      alert('Token refreshed successfully!');
    } catch (error) {
      console.error('Failed to refresh token:', error);
      alert('Failed to refresh token. Please try again.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const revokeToken = async () => {
    if (window.confirm('Are you sure you want to revoke this token? You will be logged out.')) {
      try {
        // Simulate token revocation
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Clear authentication data
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        
        // Redirect to login
        window.location.href = '/login';
      } catch (error) {
        console.error('Failed to revoke token:', error);
      }
    }
  };

  const copyToken = () => {
    if (tokenInfo?.token) {
      navigator.clipboard.writeText(tokenInfo.token);
      alert('Token copied to clipboard!');
    }
  };

  const getTimeRemaining = (expiresAt) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry - now;
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days} day${days > 1 ? 's' : ''} remaining`;
    }
    
    return `${hours}h ${minutes}m remaining`;
  };

  if (!tokenInfo) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <Icon name="AlertCircle" size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            No Active Token
          </h3>
          <p className="text-muted-foreground">
            Please log in to view your JWT token information
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          JWT Token Management
        </h2>
        <p className="text-muted-foreground">
          Monitor and manage your authentication tokens
        </p>
      </div>

      {/* Token Status Card */}
      <div className="bg-muted rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${
              tokenInfo.status === 'valid' ? 'bg-success' : 'bg-error'
            } animate-pulse`}></div>
            <h3 className="text-lg font-medium text-foreground">
              Current Token Status
            </h3>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            tokenInfo.status === 'valid' ?'bg-success text-success-foreground' :'bg-error text-error-foreground'
          }`}>
            {tokenInfo.status.toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Issued At
            </label>
            <p className="text-foreground">
              {new Date(tokenInfo.issuedAt).toLocaleString()}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Expires At
            </label>
            <p className="text-foreground">
              {new Date(tokenInfo.expiresAt).toLocaleString()}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Time Remaining
            </label>
            <p className={`font-medium ${
              getTimeRemaining(tokenInfo.expiresAt).includes('Expired') 
                ? 'text-error' :'text-success'
            }`}>
              {getTimeRemaining(tokenInfo.expiresAt)}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Issuer
            </label>
            <p className="text-foreground">{tokenInfo.issuer}</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Button
            onClick={refreshToken}
            loading={isRefreshing}
            iconName="RotateCcw"
            iconPosition="left"
          >
            Refresh Token
          </Button>
          <Button
            onClick={revokeToken}
            variant="destructive"
            iconName="Trash2"
            iconPosition="left"
          >
            Revoke Token
          </Button>
        </div>
      </div>

      {/* Token Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-foreground">
          Token Details
        </h3>

        {/* Token Value */}
        <div className="bg-muted rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-muted-foreground">
              JWT Token
            </label>
            <div className="flex items-center space-x-2">
              <Button
                onClick={() => setShowToken(!showToken)}
                variant="ghost"
                size="sm"
                iconName={showToken ? 'EyeOff' : 'Eye'}
              >
                {showToken ? 'Hide' : 'Show'}
              </Button>
              <Button
                onClick={copyToken}
                variant="ghost"
                size="sm"
                iconName="Copy"
              >
                Copy
              </Button>
            </div>
          </div>
          <div className="bg-background border border-border rounded p-3 font-mono text-sm">
            {showToken ? (
              <code className="break-all text-foreground">
                {tokenInfo.token}
              </code>
            ) : (
              <code className="text-muted-foreground">
                {'•'.repeat(64)}
              </code>
            )}
          </div>
        </div>

        {/* Token Claims */}
        <div className="bg-muted rounded-lg p-4">
          <h4 className="font-medium text-foreground mb-3">Token Claims</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subject (sub):</span>
              <span className="text-foreground font-mono">{tokenInfo.subject}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Audience (aud):</span>
              <span className="text-foreground font-mono">{tokenInfo.audience}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Scopes:</span>
              <div className="flex flex-wrap gap-1">
                {tokenInfo.scopes?.map((scope, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-accent text-accent-foreground text-xs rounded"
                  >
                    {scope}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Notice */}
      <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Icon name="AlertTriangle" size={20} className="text-warning mt-0.5" />
          <div>
            <h4 className="font-medium text-foreground mb-1">
              Security Notice
            </h4>
            <p className="text-sm text-muted-foreground">
              Keep your JWT tokens secure and never share them publicly. 
              Tokens should be stored securely and refreshed regularly to maintain security.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TokenManagement;