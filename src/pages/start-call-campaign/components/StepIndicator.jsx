import React from 'react';
import Icon from '../../../components/AppIcon';

const StepIndicator = ({ currentStep, onStepClick }) => {
  const steps = [
    { id: 1, title: 'Select Contacts', icon: 'Users' },
    { id: 2, title: 'Choose Template', icon: 'FileText' },
    { id: 3, title: 'Review & Start', icon: 'Play' }
  ];

  const getStepStatus = (stepId) => {
    if (stepId < currentStep) return 'completed';
    if (stepId === currentStep) return 'active';
    return 'pending';
  };

  const getStepClasses = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-success text-success-foreground border-success';
      case 'active':
        return 'bg-primary text-primary-foreground border-primary';
      case 'pending':
        return 'bg-muted text-muted-foreground border-border';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getConnectorClasses = (stepId) => {
    return stepId < currentStep ? 'bg-success' : 'bg-border';
  };

  return (
    <div className="flex items-center justify-center p-6 bg-card border-b border-border">
      <div className="flex items-center space-x-4">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center">
              <button
                onClick={() => onStepClick(step.id)}
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-200 hover:scale-105 ${getStepClasses(getStepStatus(step.id))}`}
                disabled={step.id > currentStep}
              >
                {getStepStatus(step.id) === 'completed' ? (
                  <Icon name="Check" size={16} />
                ) : (
                  <Icon name={step.icon} size={16} />
                )}
              </button>
              <div className="mt-2 text-center">
                <div className={`text-xs font-medium ${
                  getStepStatus(step.id) === 'active' ?'text-primary' 
                    : getStepStatus(step.id) === 'completed' ?'text-success' :'text-muted-foreground'
                }`}>
                  Step {step.id}
                </div>
                <div className={`text-xs ${
                  getStepStatus(step.id) === 'active' ?'text-foreground font-medium' :'text-muted-foreground'
                }`}>
                  {step.title}
                </div>
              </div>
            </div>
            
            {index < steps.length - 1 && (
              <div className={`w-16 h-0.5 transition-colors duration-200 ${getConnectorClasses(step.id)}`} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default StepIndicator;