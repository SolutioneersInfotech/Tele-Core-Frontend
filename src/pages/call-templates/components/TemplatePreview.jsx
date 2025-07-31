import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const TemplatePreview = ({ template, onClose, onEdit }) => {
  if (!template) return null;

  const getTypeColor = (type) => {
    switch (type) {
      case 'sales':
        return 'bg-success text-success-foreground';
      case 'product-info':
        return 'bg-accent text-accent-foreground';
      case 'lead-conversion':
        return 'bg-primary text-primary-foreground';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-modal max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <Icon name="Eye" size={24} className="text-primary" />
            <div>
              <h2 className="text-lg font-semibold text-foreground">Template Preview</h2>
              <p className="text-sm text-muted-foreground">Review your template before saving</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onEdit}
              iconName="Edit"
              iconPosition="left"
              iconSize={16}
            >
              Edit
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
            >
              <Icon name="X" size={20} />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-80px)]">
          <div className="p-6 space-y-6">
            {/* Template Header */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {template.title}
                </h3>
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${getTypeColor(template.type)}`}>
                    {template.type.replace('-', ' ')}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    Template Preview
                  </span>
                </div>
              </div>
            </div>

            {/* Call Flow Preview */}
            <div className="space-y-6">
              {/* Opening Context */}
              <div className="bg-muted/30 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-primary-foreground font-semibold text-sm">1</span>
                  </div>
                  <h4 className="font-medium text-foreground">Call Opening</h4>
                </div>
                <div className="ml-10">
                  <p className="text-foreground leading-relaxed">
                    {template.callContext}
                  </p>
                </div>
              </div>

              {/* Questions Section */}
              <div className="bg-muted/30 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                    <span className="text-accent-foreground font-semibold text-sm">2</span>
                  </div>
                  <h4 className="font-medium text-foreground">Questions to Ask</h4>
                </div>
                <div className="ml-10 space-y-3">
                  {template.questions?.filter(q => q.trim()).map((question, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-accent/20 rounded-full flex items-center justify-center mt-0.5">
                        <span className="text-accent font-medium text-xs">{index + 1}</span>
                      </div>
                      <p className="text-foreground flex-1">{question}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Closure Context */}
              <div className="bg-muted/30 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="w-8 h-8 bg-success rounded-full flex items-center justify-center">
                    <span className="text-success-foreground font-semibold text-sm">3</span>
                  </div>
                  <h4 className="font-medium text-foreground">Call Closure</h4>
                </div>
                <div className="ml-10">
                  <p className="text-foreground leading-relaxed">
                    {template.closureContext}
                  </p>
                </div>
              </div>

              {/* Desired Outcome */}
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Icon name="Target" size={20} className="text-primary" />
                  <h4 className="font-medium text-foreground">Success Goal</h4>
                </div>
                <p className="text-foreground leading-relaxed ml-7">
                  {template.desiredOutcome}
                </p>
              </div>
            </div>

            {/* Template Stats (if available) */}
            {template.usageCount !== undefined && (
              <div className="border-t border-border pt-6">
                <h4 className="font-medium text-foreground mb-4">Template Performance</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-muted/30 rounded-lg">
                    <div className="text-lg font-semibold text-foreground">
                      {template.usageCount}
                    </div>
                    <div className="text-sm text-muted-foreground">Times Used</div>
                  </div>
                  <div className="text-center p-3 bg-muted/30 rounded-lg">
                    <div className="text-lg font-semibold text-success">
                      {template.successRate}%
                    </div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                  <div className="text-center p-3 bg-muted/30 rounded-lg">
                    <div className="text-lg font-semibold text-foreground">
                      {template.avgDuration}
                    </div>
                    <div className="text-sm text-muted-foreground">Avg Duration</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border bg-muted/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Icon name="Info" size={16} />
              <span>This is a preview of how your template will appear</span>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={onClose}
              >
                Close Preview
              </Button>
              <Button
                variant="default"
                onClick={onEdit}
                iconName="Edit"
                iconPosition="left"
                iconSize={16}
              >
                Continue Editing
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplatePreview;