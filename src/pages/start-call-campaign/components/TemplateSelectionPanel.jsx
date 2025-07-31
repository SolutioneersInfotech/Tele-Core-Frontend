import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

const TemplateSelectionPanel = ({ 
  templates, 
  selectedTemplate, 
  onTemplateSelect 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState(null);

  const templateTypes = ['Sales', 'Product Info', 'Lead Conversion', 'Follow-up', 'Support'];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !selectedType || template.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getTypeColor = (type) => {
    const colors = {
      'Sales': 'bg-green-100 text-green-800',
      'Product Info': 'bg-blue-100 text-blue-800',
      'Lead Conversion': 'bg-purple-100 text-purple-800',
      'Follow-up': 'bg-orange-100 text-orange-800',
      'Support': 'bg-gray-100 text-gray-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const getSuccessRateColor = (rate) => {
    if (rate >= 80) return 'text-green-600';
    if (rate >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">
            Choose Template
          </h3>
          {selectedTemplate && (
            <div className="flex items-center space-x-2 text-sm text-success">
              <Icon name="CheckCircle" size={16} />
              <span>Template selected</span>
            </div>
          )}
        </div>

        {/* Search */}
        <Input
          type="search"
          placeholder="Search templates by name or type..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-4"
        />

        {/* Type Filters */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedType('')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              !selectedType
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            All Types
          </button>
          {templateTypes.map(type => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                selectedType === type
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Template List */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredTemplates.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Icon name="FileText" size={48} className="text-muted-foreground mb-4" />
            <h4 className="text-lg font-medium text-foreground mb-2">
              No templates found
            </h4>
            <p className="text-muted-foreground">
              Try adjusting your search criteria
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTemplates.map(template => (
              <div
                key={template.id}
                className={`p-4 rounded-lg border transition-all cursor-pointer hover:shadow-sm ${
                  selectedTemplate?.id === template.id
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border hover:border-primary/50'
                }`}
                onClick={() => onTemplateSelect(template)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="font-semibold text-foreground">
                        {template.title}
                      </h4>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTypeColor(template.type)}`}>
                        {template.type}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {template.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewTemplate(template);
                      }}
                    >
                      <Icon name="Eye" size={16} />
                    </Button>
                    {selectedTemplate?.id === template.id && (
                      <Icon name="CheckCircle" size={20} className="text-success" />
                    )}
                  </div>
                </div>

                {/* Template Stats */}
                <div className="grid grid-cols-3 gap-4 pt-3 border-t border-border">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-foreground">
                      {template.usageCount}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Times Used
                    </div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-semibold ${getSuccessRateColor(template.successRate)}`}>
                      {template.successRate}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Success Rate
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-foreground">
                      {template.avgDuration}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Avg Duration
                    </div>
                  </div>
                </div>

                {/* Questions Preview */}
                {template.questions && template.questions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="text-xs font-medium text-muted-foreground mb-2">
                      Key Questions ({template.questions.length}):
                    </div>
                    <div className="text-sm text-foreground">
                      {template.questions.slice(0, 2).map((question, index) => (
                        <div key={index} className="flex items-start space-x-2 mb-1">
                          <span className="text-muted-foreground">•</span>
                          <span className="line-clamp-1">{question}</span>
                        </div>
                      ))}
                      {template.questions.length > 2 && (
                        <div className="text-xs text-muted-foreground">
                          +{template.questions.length - 2} more questions
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Template Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {previewTemplate.title}
                  </h3>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${getTypeColor(previewTemplate.type)}`}>
                    {previewTemplate.type}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setPreviewTemplate(null)}
                >
                  <Icon name="X" size={20} />
                </Button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h4 className="font-medium text-foreground mb-2">Call Context</h4>
                <p className="text-sm text-muted-foreground">
                  {previewTemplate.callContext}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-foreground mb-2">Questions</h4>
                <div className="space-y-2">
                  {previewTemplate.questions.map((question, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <span className="text-primary font-medium">{index + 1}.</span>
                      <span className="text-sm text-foreground">{question}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-foreground mb-2">Desired Outcome</h4>
                <p className="text-sm text-muted-foreground">
                  {previewTemplate.desiredOutcome}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplateSelectionPanel;