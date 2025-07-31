import React from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const SocialLoginButton = ({ 
  provider, 
  icon, 
  onClick, 
  disabled = false, 
  className = "" 
}) => {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      fullWidth
      className={`h-12 ${className}`}
      variant="outline"
    >
      <div className="flex items-center justify-center space-x-3">
        <Icon name={icon} size={20} />
        <span className="font-medium">
          Continue with {provider}
        </span>
      </div>
    </Button>
  );
};

export default SocialLoginButton;