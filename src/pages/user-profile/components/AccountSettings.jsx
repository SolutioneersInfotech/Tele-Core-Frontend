import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Icon from '../../../components/AppIcon';

const AccountSettings = ({ user }) => {
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    marketingEmails: false
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset
  } = useForm();

  const newPassword = watch('newPassword');

  const onPasswordSubmit = async (data) => {
    try {
      // Simulate API call for password change
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Password change requested:', data);
      
      // Reset form and close
      reset();
      setIsChangingPassword(false);
      
      // Show success message (in real app, use a toast notification)
      alert('Password changed successfully!');
    } catch (error) {
      console.error('Failed to change password:', error);
    }
  };

  const handleNotificationChange = (key) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const saveNotificationSettings = async () => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log('Notification settings saved:', notifications);
      alert('Notification settings updated!');
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Account Settings
        </h2>
        <p className="text-muted-foreground">
          Manage your account preferences and security settings
        </p>
      </div>

      {/* Password Change Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-foreground">
              Password
            </h3>
            <p className="text-sm text-muted-foreground">
              Change your account password
            </p>
          </div>
          {!isChangingPassword && (
            <Button
              onClick={() => setIsChangingPassword(true)}
              variant="outline"
              iconName="Lock"
              iconPosition="left"
            >
              Change Password
            </Button>
          )}
        </div>

        {isChangingPassword && (
          <form onSubmit={handleSubmit(onPasswordSubmit)} className="space-y-4 p-4 bg-muted rounded-lg">
            <div className="relative">
              <Input
                label="Current Password"
                type={showCurrentPassword ? 'text' : 'password'}
                placeholder="Enter current password"
                error={errors?.currentPassword?.message}
                {...register('currentPassword', {
                  required: 'Current password is required'
                })}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3 top-9 text-muted-foreground hover:text-foreground"
              >
                <Icon name={showCurrentPassword ? 'EyeOff' : 'Eye'} size={16} />
              </button>
            </div>

            <div className="relative">
              <Input
                label="New Password"
                type={showNewPassword ? 'text' : 'password'}
                placeholder="Enter new password"
                error={errors?.newPassword?.message}
                {...register('newPassword', {
                  required: 'New password is required',
                  minLength: {
                    value: 8,
                    message: 'Password must be at least 8 characters'
                  }
                })}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-9 text-muted-foreground hover:text-foreground"
              >
                <Icon name={showNewPassword ? 'EyeOff' : 'Eye'} size={16} />
              </button>
            </div>

            <div className="relative">
              <Input
                label="Confirm New Password"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm new password"
                error={errors?.confirmPassword?.message}
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: value => value === newPassword || 'Passwords do not match'
                })}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-9 text-muted-foreground hover:text-foreground"
              >
                <Icon name={showConfirmPassword ? 'EyeOff' : 'Eye'} size={16} />
              </button>
            </div>

            <div className="flex items-center space-x-4 pt-2">
              <Button type="submit" iconName="Save" iconPosition="left">
                Update Password
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsChangingPassword(false);
                  reset();
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Notification Preferences */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-medium text-foreground mb-2">
            Notification Preferences
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Choose how you want to be notified about account activities
          </p>
        </div>

        <div className="space-y-4">
          {[
            {
              key: 'emailNotifications',
              label: 'Email Notifications',
              description: 'Receive notifications via email'
            },
            {
              key: 'smsNotifications',
              label: 'SMS Notifications',
              description: 'Receive notifications via SMS'
            },
            {
              key: 'pushNotifications',
              label: 'Push Notifications',
              description: 'Receive browser push notifications'
            },
            {
              key: 'marketingEmails',
              label: 'Marketing Emails',
              description: 'Receive promotional and marketing emails'
            }
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <h4 className="font-medium text-foreground">{item.label}</h4>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications[item.key]}
                  onChange={() => handleNotificationChange(item.key)}
                  className="sr-only"
                />
                <div className={`w-11 h-6 rounded-full transition-colors ${
                  notifications[item.key] ? 'bg-primary' : 'bg-gray-300'
                }`}>
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    notifications[item.key] ? 'translate-x-5' : 'translate-x-0'
                  } mt-0.5 ml-0.5`}></div>
                </div>
              </label>
            </div>
          ))}
        </div>

        <Button
          onClick={saveNotificationSettings}
          iconName="Save"
          iconPosition="left"
        >
          Save Notification Settings
        </Button>
      </div>
    </div>
  );
};

export default AccountSettings;