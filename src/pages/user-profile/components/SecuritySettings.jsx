import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Icon from '../../../components/AppIcon';

const SecuritySettings = () => {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [backupCodes, setBackupCodes] = useState([]);
  const [isEnabling2FA, setIsEnabling2FA] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');

  const enable2FA = async () => {
    setIsEnabling2FA(true);
    try {
      // Simulate API call to generate 2FA setup
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Generate mock backup codes
      const codes = Array.from({ length: 8 }, () => 
        Math.random().toString(36).substr(2, 4).toUpperCase() + '-' + 
        Math.random().toString(36).substr(2, 4).toUpperCase()
      );
      
      setBackupCodes(codes);
      setShowQRCode(true);
    } catch (error) {
      console.error('Failed to enable 2FA:', error);
    } finally {
      setIsEnabling2FA(false);
    }
  };

  const verify2FA = async () => {
    if (!verificationCode) {
      alert('Please enter the verification code');
      return;
    }
    
    try {
      // Simulate verification
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setTwoFactorEnabled(true);
      setShowQRCode(false);
      setVerificationCode('');
      alert('Two-factor authentication enabled successfully!');
    } catch (error) {
      console.error('Failed to verify 2FA:', error);
      alert('Verification failed. Please try again.');
    }
  };

  const disable2FA = async () => {
    if (window.confirm('Are you sure you want to disable two-factor authentication? This will make your account less secure.')) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        setTwoFactorEnabled(false);
        setBackupCodes([]);
        alert('Two-factor authentication disabled.');
      } catch (error) {
        console.error('Failed to disable 2FA:', error);
      }
    }
  };

  const downloadBackupCodes = () => {
    const codesText = backupCodes.join('\n');
    const blob = new Blob([codesText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup-codes.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Security Settings
        </h2>
        <p className="text-muted-foreground">
          Enhance your account security with additional protection
        </p>
      </div>

      {/* Two-Factor Authentication */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-foreground">
              Two-Factor Authentication
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Add an extra layer of security to your account
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              twoFactorEnabled 
                ? 'bg-success text-success-foreground' 
                : 'bg-error text-error-foreground'
            }`}>
              {twoFactorEnabled ? 'Enabled' : 'Disabled'}
            </span>
            
            {!twoFactorEnabled ? (
              <Button
                onClick={enable2FA}
                loading={isEnabling2FA}
                iconName="Shield"
                iconPosition="left"
              >
                Enable 2FA
              </Button>
            ) : (
              <Button
                onClick={disable2FA}
                variant="destructive"
                iconName="ShieldOff"
                iconPosition="left"
              >
                Disable 2FA
              </Button>
            )}
          </div>
        </div>

        {/* 2FA Setup Process */}
        {showQRCode && !twoFactorEnabled && (
          <div className="bg-muted rounded-lg p-6 space-y-6">
            <div>
              <h4 className="font-medium text-foreground mb-2">
                Step 1: Scan QR Code
              </h4>
              <p className="text-sm text-muted-foreground mb-4">
                Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
              </p>
              
              {/* Mock QR Code */}
              <div className="w-48 h-48 bg-white border rounded-lg flex items-center justify-center mx-auto mb-4">
                <div className="text-center">
                  <Icon name="QrCode" size={64} className="text-gray-400 mb-2" />
                  <p className="text-xs text-gray-500">QR Code</p>
                </div>
              </div>
              
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  Manual entry key:
                </p>
                <code className="bg-background border rounded px-3 py-2 text-sm font-mono">
                  JBSWY3DPEHPK3PXP
                </code>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-foreground mb-2">
                Step 2: Enter Verification Code
              </h4>
              <div className="flex items-center space-x-4">
                <Input
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  className="max-w-xs"
                />
                <Button onClick={verify2FA}>
                  Verify & Enable
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Backup Codes */}
        {twoFactorEnabled && (
          <div className="bg-muted rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-foreground">
                Backup Codes
              </h4>
              <Button
                onClick={downloadBackupCodes}
                variant="outline"
                size="sm"
                iconName="Download"
                iconPosition="left"
              >
                Download
              </Button>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4">
              Save these backup codes in a safe place. You can use them to access your account if you lose your authenticator device.
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {backupCodes.slice(0, 8).map((code, index) => (
                <div key={index} className="bg-background border rounded px-3 py-2 text-center">
                  <code className="text-sm font-mono">{code}</code>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Login Alerts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-foreground">
              Login Alerts
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Get notified when someone logs into your account
            </p>
          </div>
          
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              defaultChecked
              className="sr-only"
            />
            <div className="w-11 h-6 bg-primary rounded-full transition-colors">
              <div className="w-5 h-5 bg-white rounded-full transition-transform translate-x-5 mt-0.5 ml-0.5"></div>
            </div>
          </label>
        </div>

        <div className="bg-muted rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Icon name="Mail" size={20} className="text-primary mt-0.5" />
            <div>
              <h4 className="font-medium text-foreground mb-1">
                Email Notifications
              </h4>
              <p className="text-sm text-muted-foreground">
                We'll send you an email whenever there's a new login to your account from an unrecognized device or location.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Security Activity */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-foreground">
          Recent Security Activity
        </h3>
        
        <div className="space-y-3">
          {[
            {
              action: 'Password changed',
              timestamp: new Date(Date.now() - 86400000),
              location: 'New York, NY',
              status: 'success'
            },
            {
              action: 'Login from new device',
              timestamp: new Date(Date.now() - 172800000),
              location: 'San Francisco, CA',
              status: 'warning'
            },
            {
              action: 'Two-factor authentication enabled',
              timestamp: new Date(Date.now() - 259200000),
              location: 'New York, NY',
              status: 'success'
            }
          ].map((activity, index) => (
            <div key={index} className="bg-muted rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.status === 'success' ? 'bg-success' : 'bg-warning'
                  }`}></div>
                  <div>
                    <p className="font-medium text-foreground">
                      {activity.action}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {activity.location} • {activity.timestamp.toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  Details
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security Tips */}
      <div className="bg-primary/10 border border-primary/20 rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <Icon name="Lightbulb" size={20} className="text-primary mt-0.5" />
          <div>
            <h4 className="font-medium text-foreground mb-2">
              Security Best Practices
            </h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Use a strong, unique password for your account</li>
              <li>• Enable two-factor authentication for extra security</li>
              <li>• Regularly review your active sessions</li>
              <li>• Keep your recovery email and phone number up to date</li>
              <li>• Be cautious when accessing your account on public networks</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecuritySettings;