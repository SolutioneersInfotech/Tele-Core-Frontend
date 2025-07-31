import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const APIConfigurationTab = () => {
  const [apiConfig, setApiConfig] = useState({
    telephonyApiKey: 'sk-tel_••••••••••••••••••••••••••••••••',
    telephonyEndpoint: 'https://api.telecaller.com/v1',
    aiServiceKey: 'sk-ai_••••••••••••••••••••••••••••••••',
    aiServiceEndpoint: 'https://api.openai.com/v1',
    crmIntegrationToken: 'crm_••••••••••••••••••••••••••••••••',
    crmEndpoint: 'https://api.salesforce.com/v1'
  });

  const [showKeys, setShowKeys] = useState({
    telephonyApiKey: false,
    aiServiceKey: false,
    crmIntegrationToken: false
  });

  const [testResults, setTestResults] = useState({});
  const [isLoading, setIsLoading] = useState({});

  const handleInputChange = (field, value) => {
    setApiConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const toggleKeyVisibility = (field) => {
    setShowKeys(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const testConnection = async (service) => {
    setIsLoading(prev => ({ ...prev, [service]: true }));
    
    // Mock API test
    setTimeout(() => {
      const isSuccess = Math.random() > 0.3;
      setTestResults(prev => ({
        ...prev,
        [service]: {
          status: isSuccess ? 'success' : 'error',
          message: isSuccess ? 'Connection successful' : 'Connection failed - Invalid credentials',
          timestamp: new Date().toLocaleString()
        }
      }));
      setIsLoading(prev => ({ ...prev, [service]: false }));
    }, 2000);
  };

  const saveConfiguration = () => {
    // Mock save operation
    console.log('Saving API configuration:', apiConfig);
  };

  const apiServices = [
    {
      id: 'telephony',
      title: 'Telephony Service',
      description: 'Configure your telephony provider for making calls',
      icon: 'Phone',
      keyField: 'telephonyApiKey',
      endpointField: 'telephonyEndpoint',
      testKey: 'telephony'
    },
    {
      id: 'ai',
      title: 'AI Service',
      description: 'Configure AI service for conversation handling',
      icon: 'Brain',
      keyField: 'aiServiceKey',
      endpointField: 'aiServiceEndpoint',
      testKey: 'ai'
    },
    {
      id: 'crm',
      title: 'CRM Integration',
      description: 'Connect with your CRM system for contact sync',
      icon: 'Database',
      keyField: 'crmIntegrationToken',
      endpointField: 'crmEndpoint',
      testKey: 'crm'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">API Configuration</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure external service connections and API credentials
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-success/10 text-success rounded-md">
            <div className="w-2 h-2 bg-success rounded-full"></div>
            <span className="text-sm font-medium">All Services Connected</span>
          </div>
        </div>
      </div>

      {/* API Services Configuration */}
      <div className="space-y-6">
        {apiServices.map((service) => (
          <div key={service.id} className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-10 h-10 bg-primary/10 text-primary rounded-lg">
                  <Icon name={service.icon} size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-foreground">{service.title}</h3>
                  <p className="text-sm text-muted-foreground">{service.description}</p>
                </div>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => testConnection(service.testKey)}
                loading={isLoading[service.testKey]}
                iconName="Zap"
                iconPosition="left"
                iconSize={16}
              >
                Test Connection
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* API Key/Token Field */}
              <div className="relative">
                <Input
                  label={service.id === 'crm' ? 'Integration Token' : 'API Key'}
                  type={showKeys[service.keyField] ? 'text' : 'password'}
                  value={apiConfig[service.keyField]}
                  onChange={(e) => handleInputChange(service.keyField, e.target.value)}
                  placeholder={`Enter your ${service.title.toLowerCase()} ${service.id === 'crm' ? 'token' : 'API key'}`}
                  required
                />
                <button
                  type="button"
                  onClick={() => toggleKeyVisibility(service.keyField)}
                  className="absolute right-3 top-8 text-muted-foreground hover:text-foreground"
                >
                  <Icon name={showKeys[service.keyField] ? 'EyeOff' : 'Eye'} size={16} />
                </button>
              </div>

              {/* Endpoint Field */}
              <Input
                label="API Endpoint"
                type="url"
                value={apiConfig[service.endpointField]}
                onChange={(e) => handleInputChange(service.endpointField, e.target.value)}
                placeholder={`Enter ${service.title.toLowerCase()} endpoint URL`}
                required
              />
            </div>

            {/* Test Results */}
            {testResults[service.testKey] && (
              <div className={`mt-4 p-3 rounded-md border ${
                testResults[service.testKey].status === 'success' ?'bg-success/10 border-success/20 text-success' :'bg-error/10 border-error/20 text-error'
              }`}>
                <div className="flex items-center space-x-2">
                  <Icon 
                    name={testResults[service.testKey].status === 'success' ? 'CheckCircle' : 'XCircle'} 
                    size={16} 
                  />
                  <span className="text-sm font-medium">
                    {testResults[service.testKey].message}
                  </span>
                  <span className="text-xs opacity-75 ml-auto">
                    {testResults[service.testKey].timestamp}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Security Notice */}
      <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Icon name="Shield" size={20} className="text-warning mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-warning">Security Notice</h4>
            <p className="text-sm text-muted-foreground mt-1">
              API keys and tokens are encrypted and stored securely. Never share your credentials with unauthorized users.
              Last configuration update: July 29, 2025 at 11:15 AM
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center space-x-4">
          <Button variant="outline" iconName="Download" iconPosition="left" iconSize={16}>
            Export Config
          </Button>
          <Button variant="outline" iconName="Upload" iconPosition="left" iconSize={16}>
            Import Config
          </Button>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            Reset to Defaults
          </Button>
          <Button onClick={saveConfiguration} iconName="Save" iconPosition="left" iconSize={16}>
            Save Configuration
          </Button>
        </div>
      </div>
    </div>
  );
};

export default APIConfigurationTab;