import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const TemplateEditor = ({ template, onSave, onDelete, onDuplicate, onPreview }) => {
  const [formData, setFormData] = useState({
    title: '',
    type: 'sales',
    callContext: '',
    questions: [''],
    closureContext: '',
    desiredOutcome: ''
  });
  const [isModified, setIsModified] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const typeOptions = [
    { value: 'sales', label: 'Sales' },
    { value: 'product-info', label: 'Product Info' },
    { value: 'lead-conversion', label: 'Lead Conversion' }
  ];

  useEffect(() => {
    if (template) {
      setFormData({
        title: template.title || '',
        type: template.type || 'sales',
        callContext: template.callContext || '',
        questions: template.questions || [''],
        closureContext: template.closureContext || '',
        desiredOutcome: template.desiredOutcome || ''
      });
      setIsModified(false);
      setValidationErrors({});
    }
  }, [template]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setIsModified(true);
    
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleQuestionChange = (index, value) => {
    const newQuestions = [...formData.questions];
    newQuestions[index] = value;
    setFormData(prev => ({
      ...prev,
      questions: newQuestions
    }));
    setIsModified(true);
  };

  const addQuestion = () => {
    setFormData(prev => ({
      ...prev,
      questions: [...prev.questions, '']
    }));
    setIsModified(true);
  };

  const removeQuestion = (index) => {
    if (formData.questions.length > 1) {
      const newQuestions = formData.questions.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        questions: newQuestions
      }));
      setIsModified(true);
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.title.trim()) {
      errors.title = 'Template title is required';
    }
    
    if (!formData.callContext.trim()) {
      errors.callContext = 'Call context is required';
    }
    
    if (formData.questions.every(q => !q.trim())) {
      errors.questions = 'At least one question is required';
    }
    
    if (!formData.closureContext.trim()) {
      errors.closureContext = 'Closure context is required';
    }
    
    if (!formData.desiredOutcome.trim()) {
      errors.desiredOutcome = 'Desired outcome is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave({
        ...template,
        ...formData,
        questions: formData.questions.filter(q => q.trim()),
        lastModified: new Date().toISOString()
      });
      setIsModified(false);
    }
  };

  const handlePreview = () => {
    if (validateForm()) {
      onPreview(formData);
    }
  };

  if (!template) {
    return (
      <div className="h-full flex items-center justify-center bg-muted/30">
        <div className="text-center">
          <Icon name="FileText" size={64} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            Select a Template
          </h3>
          <p className="text-muted-foreground mb-4">
            Choose a template from the library to edit or create a new one
          </p>
          <Button
            variant="outline"
            onClick={() => onSave({
              id: Date.now(),
              title: 'New Template',
              type: 'sales',
              callContext: '',
              questions: [''],
              closureContext: '',
              desiredOutcome: '',
              usageCount: 0,
              successRate: 0,
              avgDuration: '0:00',
              lastModified: new Date().toISOString(),
              description: 'New template description'
            })}
            iconName="Plus"
            iconPosition="left"
          >
            Create New Template
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="p-6 border-b border-border bg-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <h2 className="text-lg font-semibold text-foreground">
              {template.id ? 'Edit Template' : 'New Template'}
            </h2>
            {isModified && (
              <span className="px-2 py-1 text-xs bg-warning text-warning-foreground rounded-full">
                Unsaved changes
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePreview}
              iconName="Eye"
              iconPosition="left"
              iconSize={16}
            >
              Preview
            </Button>
            
            {template.id && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onDuplicate(template)}
                  iconName="Copy"
                  iconPosition="left"
                  iconSize={16}
                >
                  Duplicate
                </Button>
                
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => onDelete(template.id)}
                  iconName="Trash2"
                  iconPosition="left"
                  iconSize={16}
                >
                  Delete
                </Button>
              </>
            )}
            
            <Button
              variant="default"
              size="sm"
              onClick={handleSave}
              iconName="Save"
              iconPosition="left"
              iconSize={16}
            >
              Save Template
            </Button>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-md font-medium text-foreground">Basic Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Template Title"
              type="text"
              placeholder="Enter template title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              error={validationErrors.title}
              required
            />
            
            <Select
              label="Template Type"
              options={typeOptions}
              value={formData.type}
              onChange={(value) => handleInputChange('type', value)}
              required
            />
          </div>
        </div>

        {/* Call Context */}
        <div className="space-y-4">
          <h3 className="text-md font-medium text-foreground">Call Context</h3>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Opening Context <span className="text-destructive">*</span>
            </label>
            <textarea
              className="w-full min-h-[100px] p-3 border border-border rounded-md bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-vertical"
              placeholder="Describe the context and purpose of this call template..."
              value={formData.callContext}
              onChange={(e) => handleInputChange('callContext', e.target.value)}
            />
            {validationErrors.callContext && (
              <p className="text-sm text-destructive">{validationErrors.callContext}</p>
            )}
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-md font-medium text-foreground">Questions to Ask</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={addQuestion}
              iconName="Plus"
              iconPosition="left"
              iconSize={16}
            >
              Add Question
            </Button>
          </div>
          
          <div className="space-y-3">
            {formData.questions.map((question, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="flex-1">
                  <Input
                    type="text"
                    placeholder={`Question ${index + 1}`}
                    value={question}
                    onChange={(e) => handleQuestionChange(index, e.target.value)}
                  />
                </div>
                {formData.questions.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeQuestion(index)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Icon name="X" size={16} />
                  </Button>
                )}
              </div>
            ))}
            {validationErrors.questions && (
              <p className="text-sm text-destructive">{validationErrors.questions}</p>
            )}
          </div>
        </div>

        {/* Closure Context */}
        <div className="space-y-4">
          <h3 className="text-md font-medium text-foreground">Call Closure</h3>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Closure Context <span className="text-destructive">*</span>
            </label>
            <textarea
              className="w-full min-h-[80px] p-3 border border-border rounded-md bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-vertical"
              placeholder="How should the call be concluded?"
              value={formData.closureContext}
              onChange={(e) => handleInputChange('closureContext', e.target.value)}
            />
            {validationErrors.closureContext && (
              <p className="text-sm text-destructive">{validationErrors.closureContext}</p>
            )}
          </div>
        </div>

        {/* Desired Outcome */}
        <div className="space-y-4">
          <h3 className="text-md font-medium text-foreground">Success Metrics</h3>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Desired Outcome <span className="text-destructive">*</span>
            </label>
            <textarea
              className="w-full min-h-[80px] p-3 border border-border rounded-md bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-vertical"
              placeholder="What is the desired outcome of this call?"
              value={formData.desiredOutcome}
              onChange={(e) => handleInputChange('desiredOutcome', e.target.value)}
            />
            {validationErrors.desiredOutcome && (
              <p className="text-sm text-destructive">{validationErrors.desiredOutcome}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateEditor;