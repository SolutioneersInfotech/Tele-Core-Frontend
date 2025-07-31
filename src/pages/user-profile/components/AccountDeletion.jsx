import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Icon from '../../../components/AppIcon';

const AccountDeletion = () => {
  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [exportData, setExportData] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm();

  const confirmationText = watch('confirmationText');

  const handleDataExport = async () => {
    try {
      // Simulate data export
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock user data export
      const userData = {
        profile: {
          name: 'Demo User',
          email: 'demo@example.com',
          phone: '+1234567890',
          created: '2024-01-01T00:00:00Z'
        },
        contacts: [],
        callHistory: [],
        templates: [],
        preferences: {}
      };
      
      const blob = new Blob([JSON.stringify(userData, null, 2)], { 
        type: 'application/json' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'account-data-export.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      alert('Data exported successfully!');
    } catch (error) {
      console.error('Failed to export data:', error);
      alert('Failed to export data. Please try again.');
    }
  };

  const onDeleteSubmit = async (data) => {
    if (data.confirmationText !== 'DELETE MY ACCOUNT') {
      alert('Please type "DELETE MY ACCOUNT" exactly as shown');
      return;
    }

    setIsDeleting(true);
    try {
      // Simulate account deletion process
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Clear all local storage
      localStorage.clear();
      sessionStorage.clear();
      
      alert('Account deletion request submitted. You will receive a confirmation email.');
      
      // In a real app, redirect to a goodbye page or login
      window.location.href = '/login';
    } catch (error) {
      console.error('Failed to delete account:', error);
      alert('Failed to delete account. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Account Deletion
        </h2>
        <p className="text-muted-foreground">
          Permanently delete your account and all associated data
        </p>
      </div>

      {/* Warning Section */}
      <div className="bg-error/10 border border-error/20 rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <Icon name="AlertTriangle" size={24} className="text-error mt-0.5" />
          <div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              Warning: This action cannot be undone
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Deleting your account will permanently remove all your data, including:
            </p>
            <ul className="text-sm text-muted-foreground space-y-1 mb-4">
              <li>• Your profile information and settings</li>
              <li>• All contacts and contact lists</li>
              <li>• Call history and recordings</li>
              <li>• Custom call templates</li>
              <li>• Campaign data and analytics</li>
              <li>• Account preferences and configurations</li>
            </ul>
            <p className="text-sm text-error font-medium">
              This action is irreversible and cannot be recovered.
            </p>
          </div>
        </div>
      </div>

      {/* Data Export Option */}
      <div className="bg-muted rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <Icon name="Download" size={20} className="text-primary mt-0.5" />
          <div className="flex-1">
            <h3 className="text-lg font-medium text-foreground mb-2">
              Export Your Data First
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Before deleting your account, we recommend downloading a copy of your data. 
              This includes your profile information, contacts, call history, and templates.
            </p>
            
            <div className="flex items-center space-x-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exportData}
                  onChange={(e) => setExportData(e.target.checked)}
                  className="h-4 w-4 rounded border border-input bg-background text-primary focus:ring-2 focus:ring-ring focus:ring-offset-2"
                />
                <span className="text-sm text-muted-foreground">
                  I want to export my data before deletion
                </span>
              </label>
              
              {exportData && (
                <Button
                  onClick={handleDataExport}
                  variant="outline"
                  size="sm"
                  iconName="Download"
                  iconPosition="left"
                >
                  Export Data
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Account Deletion Section */}
      <div className="space-y-6">
        {!showDeleteForm ? (
          <div className="text-center py-8">
            <Button
              onClick={() => setShowDeleteForm(true)}
              variant="destructive"
              iconName="Trash2"
              iconPosition="left"
              className="mx-auto"
            >
              I Want to Delete My Account
            </Button>
          </div>
        ) : (
          <div className="bg-error/5 border border-error/20 rounded-lg p-6">
            <h3 className="text-lg font-medium text-foreground mb-4">
              Confirm Account Deletion
            </h3>
            
            <form onSubmit={handleSubmit(onDeleteSubmit)} className="space-y-6">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  To confirm account deletion, please:
                </p>
                
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground ml-4">
                  <li>Type <strong className="text-foreground font-mono">"DELETE MY ACCOUNT"</strong> in the field below</li>
                  <li>Click the delete button to proceed</li>
                  <li>Check your email for final confirmation</li>
                </ol>
              </div>

              <Input
                label={
                  <span>
                    Type <code className="bg-muted px-1 rounded text-xs">DELETE MY ACCOUNT</code> to continue
                  </span>
                }
                placeholder="DELETE MY ACCOUNT"
                error={errors?.confirmationText?.message}
                {...register('confirmationText', {
                  required: 'Confirmation text is required',
                  validate: value => 
                    value === 'DELETE MY ACCOUNT' || 'Please type "DELETE MY ACCOUNT" exactly as shown'
                })}
              />

              <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Icon name="Clock" size={16} className="text-warning mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">
                      <strong>Grace Period:</strong> You have 30 days to change your mind. 
                      After submitting this request, you can contact support to cancel the deletion.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <Button
                  type="submit"
                  variant="destructive"
                  loading={isDeleting}
                  disabled={confirmationText !== 'DELETE MY ACCOUNT'}
                  iconName="Trash2"
                  iconPosition="left"
                >
                  {isDeleting ? 'Processing Deletion...' : 'Delete My Account Permanently'}
                </Button>
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDeleteForm(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Support Contact */}
      <div className="bg-muted rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <Icon name="HelpCircle" size={20} className="text-primary mt-0.5" />
          <div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              Need Help?
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              If you're having issues with your account or have questions about deletion, 
              our support team is here to help.
            </p>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                iconName="Mail"
                iconPosition="left"
                onClick={() => window.location.href = 'mailto:support@aitelecallerpro.com'}
              >
                Contact Support
              </Button>
              <Button
                variant="outline"
                size="sm"
                iconName="MessageCircle"
                iconPosition="left"
                onClick={() => console.log('Open chat support')}
              >
                Live Chat
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountDeletion;