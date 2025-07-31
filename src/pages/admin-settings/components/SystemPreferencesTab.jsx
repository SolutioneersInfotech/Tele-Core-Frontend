import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const SystemPreferencesTab = () => {
  const [preferences, setPreferences] = useState({
    timezone: 'America/New_York',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12',
    numberFormat: 'US',
    currency: 'USD',
    callRecordingRetention: 90,
    autoDeleteOldRecordings: true,
    enableEmailNotifications: true,
    enableSMSNotifications: false,
    enablePushNotifications: true,
    notifyOnCallComplete: true,
    notifyOnCampaignComplete: true,
    notifyOnSystemErrors: true,
    maxConcurrentCalls: 10,
    callRetryAttempts: 3,
    callRetryDelay: 300,
    enableDarkMode: false,
    enableSoundEffects: true,
    autoSaveInterval: 30,
    sessionTimeout: 480
  });

  const timezoneOptions = [
    { value: 'America/New_York', label: 'Eastern Time (ET)' },
    { value: 'America/Chicago', label: 'Central Time (CT)' },
    { value: 'America/Denver', label: 'Mountain Time (MT)' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
    { value: 'Europe/London', label: 'Greenwich Mean Time (GMT)' },
    { value: 'Europe/Paris', label: 'Central European Time (CET)' },
    { value: 'Asia/Tokyo', label: 'Japan Standard Time (JST)' }
  ];

  const dateFormatOptions = [
    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (US)' },
    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (UK)' },
    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (ISO)' }
  ];

  const timeFormatOptions = [
    { value: '12', label: '12-hour (AM/PM)' },
    { value: '24', label: '24-hour' }
  ];

  const numberFormatOptions = [
    { value: 'US', label: 'US (1,000.00)' },
    { value: 'EU', label: 'European (1.000,00)' },
    { value: 'IN', label: 'Indian (1,00,000.00)' }
  ];

  const currencyOptions = [
    { value: 'USD', label: 'US Dollar ($)' },
    { value: 'EUR', label: 'Euro (€)' },
    { value: 'GBP', label: 'British Pound (£)' },
    { value: 'JPY', label: 'Japanese Yen (¥)' },
    { value: 'INR', label: 'Indian Rupee (₹)' }
  ];

  const retentionOptions = [
    { value: 30, label: '30 days' },
    { value: 60, label: '60 days' },
    { value: 90, label: '90 days' },
    { value: 180, label: '6 months' },
    { value: 365, label: '1 year' },
    { value: -1, label: 'Never delete' }
  ];

  const handleInputChange = (field, value) => {
    setPreferences(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCheckboxChange = (field, checked) => {
    setPreferences(prev => ({
      ...prev,
      [field]: checked
    }));
  };

  const savePreferences = () => {
    console.log('Saving system preferences:', preferences);
  };

  const resetToDefaults = () => {
    // Reset to default values
    setPreferences({
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12',
      numberFormat: 'US',
      currency: 'USD',
      callRecordingRetention: 90,
      autoDeleteOldRecordings: true,
      enableEmailNotifications: true,
      enableSMSNotifications: false,
      enablePushNotifications: true,
      notifyOnCallComplete: true,
      notifyOnCampaignComplete: true,
      notifyOnSystemErrors: true,
      maxConcurrentCalls: 10,
      callRetryAttempts: 3,
      callRetryDelay: 300,
      enableDarkMode: false,
      enableSoundEffects: true,
      autoSaveInterval: 30,
      sessionTimeout: 480
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">System Preferences</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure application defaults and system behavior
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Regional Settings */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
              <Icon name="Globe" size={18} />
            </div>
            <h3 className="text-lg font-medium text-foreground">Regional Settings</h3>
          </div>

          <div className="space-y-4">
            <Select
              label="Timezone"
              options={timezoneOptions}
              value={preferences.timezone}
              onChange={(value) => handleInputChange('timezone', value)}
              description="Default timezone for all date/time displays"
            />

            <Select
              label="Date Format"
              options={dateFormatOptions}
              value={preferences.dateFormat}
              onChange={(value) => handleInputChange('dateFormat', value)}
              description="How dates are displayed throughout the application"
            />

            <Select
              label="Time Format"
              options={timeFormatOptions}
              value={preferences.timeFormat}
              onChange={(value) => handleInputChange('timeFormat', value)}
              description="12-hour or 24-hour time display"
            />

            <Select
              label="Number Format"
              options={numberFormatOptions}
              value={preferences.numberFormat}
              onChange={(value) => handleInputChange('numberFormat', value)}
              description="Number formatting style for statistics"
            />

            <Select
              label="Currency"
              options={currencyOptions}
              value={preferences.currency}
              onChange={(value) => handleInputChange('currency', value)}
              description="Default currency for cost calculations"
            />
          </div>
        </div>

        {/* Call Management */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
              <Icon name="Phone" size={18} />
            </div>
            <h3 className="text-lg font-medium text-foreground">Call Management</h3>
          </div>

          <div className="space-y-4">
            <Input
              label="Max Concurrent Calls"
              type="number"
              value={preferences.maxConcurrentCalls}
              onChange={(e) => handleInputChange('maxConcurrentCalls', parseInt(e.target.value))}
              description="Maximum number of simultaneous calls"
              min="1"
              max="50"
            />

            <Input
              label="Call Retry Attempts"
              type="number"
              value={preferences.callRetryAttempts}
              onChange={(e) => handleInputChange('callRetryAttempts', parseInt(e.target.value))}
              description="Number of retry attempts for failed calls"
              min="0"
              max="10"
            />

            <Input
              label="Retry Delay (seconds)"
              type="number"
              value={preferences.callRetryDelay}
              onChange={(e) => handleInputChange('callRetryDelay', parseInt(e.target.value))}
              description="Delay between retry attempts"
              min="60"
              max="3600"
            />

            <Select
              label="Recording Retention"
              options={retentionOptions}
              value={preferences.callRecordingRetention}
              onChange={(value) => handleInputChange('callRecordingRetention', value)}
              description="How long to keep call recordings"
            />

            <Checkbox
              label="Auto-delete Old Recordings"
              description="Automatically delete recordings after retention period"
              checked={preferences.autoDeleteOldRecordings}
              onChange={(e) => handleCheckboxChange('autoDeleteOldRecordings', e.target.checked)}
            />
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
            <Icon name="Bell" size={18} />
          </div>
          <h3 className="text-lg font-medium text-foreground">Notification Settings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-foreground">Notification Channels</h4>
            <Checkbox
              label="Email Notifications"
              description="Receive notifications via email"
              checked={preferences.enableEmailNotifications}
              onChange={(e) => handleCheckboxChange('enableEmailNotifications', e.target.checked)}
            />
            <Checkbox
              label="SMS Notifications"
              description="Receive notifications via SMS"
              checked={preferences.enableSMSNotifications}
              onChange={(e) => handleCheckboxChange('enableSMSNotifications', e.target.checked)}
            />
            <Checkbox
              label="Push Notifications"
              description="Receive browser push notifications"
              checked={preferences.enablePushNotifications}
              onChange={(e) => handleCheckboxChange('enablePushNotifications', e.target.checked)}
            />
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-medium text-foreground">Notification Types</h4>
            <Checkbox
              label="Call Completion"
              description="Notify when individual calls complete"
              checked={preferences.notifyOnCallComplete}
              onChange={(e) => handleCheckboxChange('notifyOnCallComplete', e.target.checked)}
            />
            <Checkbox
              label="Campaign Completion"
              description="Notify when campaigns finish"
              checked={preferences.notifyOnCampaignComplete}
              onChange={(e) => handleCheckboxChange('notifyOnCampaignComplete', e.target.checked)}
            />
            <Checkbox
              label="System Errors"
              description="Notify about system errors and issues"
              checked={preferences.notifyOnSystemErrors}
              onChange={(e) => handleCheckboxChange('notifyOnSystemErrors', e.target.checked)}
            />
          </div>
        </div>
      </div>

      {/* Application Settings */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
            <Icon name="Settings" size={18} />
          </div>
          <h3 className="text-lg font-medium text-foreground">Application Settings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <Input
              label="Auto-save Interval (seconds)"
              type="number"
              value={preferences.autoSaveInterval}
              onChange={(e) => handleInputChange('autoSaveInterval', parseInt(e.target.value))}
              description="How often to auto-save form data"
              min="10"
              max="300"
            />

            <Input
              label="Session Timeout (minutes)"
              type="number"
              value={preferences.sessionTimeout}
              onChange={(e) => handleInputChange('sessionTimeout', parseInt(e.target.value))}
              description="Automatic logout after inactivity"
              min="30"
              max="1440"
            />
          </div>

          <div className="space-y-3">
            <Checkbox
              label="Enable Dark Mode"
              description="Use dark theme for the application"
              checked={preferences.enableDarkMode}
              onChange={(e) => handleCheckboxChange('enableDarkMode', e.target.checked)}
            />
            <Checkbox
              label="Enable Sound Effects"
              description="Play sounds for notifications and actions"
              checked={preferences.enableSoundEffects}
              onChange={(e) => handleCheckboxChange('enableSoundEffects', e.target.checked)}
            />
          </div>
        </div>
      </div>

      {/* Current Settings Preview */}
      <div className="bg-muted/30 border border-border rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
            <Icon name="Eye" size={18} />
          </div>
          <h3 className="text-lg font-medium text-foreground">Settings Preview</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Current Time:</span>
            <div className="font-medium text-foreground">
              {new Date().toLocaleString('en-US', {
                timeZone: preferences.timezone,
                hour12: preferences.timeFormat === '12'
              })}
            </div>
          </div>
          <div>
            <span className="text-muted-foreground">Sample Number:</span>
            <div className="font-medium text-foreground">
              {preferences.numberFormat === 'US' ? '1,234.56' : 
               preferences.numberFormat === 'EU' ? '1.234,56' : '1,23,456.78'}
            </div>
          </div>
          <div>
            <span className="text-muted-foreground">Sample Currency:</span>
            <div className="font-medium text-foreground">
              {preferences.currency === 'USD' ? '$1,234.56' :
               preferences.currency === 'EUR' ? '€1,234.56' :
               preferences.currency === 'GBP' ? '£1,234.56' :
               preferences.currency === 'JPY' ? '¥1,235' : '₹1,234.56'}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={resetToDefaults} iconName="RotateCcw" iconPosition="left" iconSize={16}>
            Reset to Defaults
          </Button>
          <Button variant="outline" iconName="Download" iconPosition="left" iconSize={16}>
            Export Settings
          </Button>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            Cancel Changes
          </Button>
          <Button onClick={savePreferences} iconName="Save" iconPosition="left" iconSize={16}>
            Save Preferences
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SystemPreferencesTab;