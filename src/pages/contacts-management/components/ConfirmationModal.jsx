import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'destructive',
  icon = 'AlertTriangle'
}) => {
  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case 'destructive':
        return {
          iconColor: 'text-destructive',
          bgColor: 'bg-destructive/10',
          buttonVariant: 'destructive'
        };
      case 'warning':
        return {
          iconColor: 'text-warning',
          bgColor: 'bg-warning/10',
          buttonVariant: 'warning'
        };
      default:
        return {
          iconColor: 'text-primary',
          bgColor: 'bg-primary/10',
          buttonVariant: 'default'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-modal w-full max-w-md">
        <div className="p-6">
          {/* Icon */}
          <div className={`w-12 h-12 rounded-full ${styles.bgColor} flex items-center justify-center mx-auto mb-4`}>
            <Icon name={icon} size={24} className={styles.iconColor} />
          </div>

          {/* Content */}
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {title}
            </h3>
            <p className="text-muted-foreground text-sm">
              {message}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-center space-x-3">
            <Button 
              variant="ghost" 
              onClick={onClose}
              className="flex-1"
            >
              {cancelText}
            </Button>
            <Button 
              variant={styles.buttonVariant}
              onClick={onConfirm}
              className="flex-1"
            >
              {confirmText}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;