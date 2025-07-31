import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const AISettingsTab = () => {
  const [aiSettings, setAiSettings] = useState({
    voiceModel: 'alloy',
    responseSpeed: 'normal',
    conversationTimeout: 30,
    maxCallDuration: 300,
    enableCallRecording: true,
    enableSentimentAnalysis: true,
    enableRealTimeTranscription: false,
    conversationStyle: 'professional',
    language: 'en-US',
    customGreeting: `Hello! This is an automated call from AI TeleCaller Pro. I'm calling to discuss our latest product offerings that might interest you. Do you have a few minutes to chat?`,
    closureMessage: `Thank you for your time today. Based on our conversation, I'll send you the relevant information via email. Have a great day!`,
    fallbackResponse: `I apologize, but I didn't quite understand that. Could you please repeat or rephrase your response?`
  });

  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);

  const voiceOptions = [
    { value: 'alloy', label: 'Alloy (Professional Male)' },
    { value: 'echo', label: 'Echo (Friendly Female)' },
    { value: 'fable', label: 'Fable (Warm Male)' },
    { value: 'onyx', label: 'Onyx (Confident Male)' },
    { value: 'nova', label: 'Nova (Energetic Female)' },
    { value: 'shimmer', label: 'Shimmer (Gentle Female)' }
  ];

  const responseSpeedOptions = [
    { value: 'slow', label: 'Slow (1.5s delay)' },
    { value: 'normal', label: 'Normal (1.0s delay)' },
    { value: 'fast', label: 'Fast (0.5s delay)' }
  ];

  const conversationStyleOptions = [
    { value: 'professional', label: 'Professional' },
    { value: 'friendly', label: 'Friendly' },
    { value: 'casual', label: 'Casual' },
    { value: 'formal', label: 'Formal' }
  ];

  const languageOptions = [
    { value: 'en-US', label: 'English (US)' },
    { value: 'en-GB', label: 'English (UK)' },
    { value: 'es-ES', label: 'Spanish (Spain)' },
    { value: 'fr-FR', label: 'French (France)' },
    { value: 'de-DE', label: 'German (Germany)' }
  ];

  const handleInputChange = (field, value) => {
    setAiSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCheckboxChange = (field, checked) => {
    setAiSettings(prev => ({
      ...prev,
      [field]: checked
    }));
  };

  const playVoicePreview = () => {
    setIsPreviewPlaying(true);
    // Mock voice preview
    setTimeout(() => {
      setIsPreviewPlaying(false);
    }, 3000);
  };

  const saveAISettings = () => {
    console.log('Saving AI settings:', aiSettings);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">AI Settings</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure AI behavior, voice settings, and conversation parameters
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={playVoicePreview}
            loading={isPreviewPlaying}
            iconName="Play"
            iconPosition="left"
            iconSize={16}
          >
            Preview Voice
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Voice & Speech Settings */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
              <Icon name="Mic" size={18} />
            </div>
            <h3 className="text-lg font-medium text-foreground">Voice & Speech</h3>
          </div>

          <div className="space-y-4">
            <Select
              label="Voice Model"
              options={voiceOptions}
              value={aiSettings.voiceModel}
              onChange={(value) => handleInputChange('voiceModel', value)}
              description="Choose the AI voice for your calls"
            />

            <Select
              label="Response Speed"
              options={responseSpeedOptions}
              value={aiSettings.responseSpeed}
              onChange={(value) => handleInputChange('responseSpeed', value)}
              description="How quickly AI responds to customer input"
            />

            <Select
              label="Language"
              options={languageOptions}
              value={aiSettings.language}
              onChange={(value) => handleInputChange('language', value)}
              description="Primary language for conversations"
            />

            <Select
              label="Conversation Style"
              options={conversationStyleOptions}
              value={aiSettings.conversationStyle}
              onChange={(value) => handleInputChange('conversationStyle', value)}
              description="Overall tone and approach for conversations"
            />
          </div>
        </div>

        {/* Call Behavior Settings */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
              <Icon name="Settings" size={18} />
            </div>
            <h3 className="text-lg font-medium text-foreground">Call Behavior</h3>
          </div>

          <div className="space-y-4">
            <Input
              label="Conversation Timeout (seconds)"
              type="number"
              value={aiSettings.conversationTimeout}
              onChange={(e) => handleInputChange('conversationTimeout', parseInt(e.target.value))}
              description="Time to wait for customer response before prompting"
              min="10"
              max="60"
            />

            <Input
              label="Max Call Duration (seconds)"
              type="number"
              value={aiSettings.maxCallDuration}
              onChange={(e) => handleInputChange('maxCallDuration', parseInt(e.target.value))}
              description="Maximum duration for each call"
              min="60"
              max="1800"
            />

            <div className="space-y-3">
              <Checkbox
                label="Enable Call Recording"
                description="Record all calls for quality and training purposes"
                checked={aiSettings.enableCallRecording}
                onChange={(e) => handleCheckboxChange('enableCallRecording', e.target.checked)}
              />

              <Checkbox
                label="Enable Sentiment Analysis"
                description="Analyze customer sentiment during calls"
                checked={aiSettings.enableSentimentAnalysis}
                onChange={(e) => handleCheckboxChange('enableSentimentAnalysis', e.target.checked)}
              />

              <Checkbox
                label="Enable Real-time Transcription"
                description="Generate live transcripts during calls"
                checked={aiSettings.enableRealTimeTranscription}
                onChange={(e) => handleCheckboxChange('enableRealTimeTranscription', e.target.checked)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Conversation Templates */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
            <Icon name="MessageSquare" size={18} />
          </div>
          <h3 className="text-lg font-medium text-foreground">Conversation Templates</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Custom Greeting Message
            </label>
            <textarea
              value={aiSettings.customGreeting}
              onChange={(e) => handleInputChange('customGreeting', e.target.value)}
              className="w-full h-24 px-3 py-2 border border-border rounded-md bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
              placeholder="Enter your custom greeting message..."
            />
            <p className="text-xs text-muted-foreground mt-1">
              This message will be used to start conversations
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Closure Message
            </label>
            <textarea
              value={aiSettings.closureMessage}
              onChange={(e) => handleInputChange('closureMessage', e.target.value)}
              className="w-full h-24 px-3 py-2 border border-border rounded-md bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
              placeholder="Enter your closure message..."
            />
            <p className="text-xs text-muted-foreground mt-1">
              This message will be used to end conversations
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Fallback Response
            </label>
            <textarea
              value={aiSettings.fallbackResponse}
              onChange={(e) => handleInputChange('fallbackResponse', e.target.value)}
              className="w-full h-20 px-3 py-2 border border-border rounded-md bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
              placeholder="Enter fallback response for unclear inputs..."
            />
            <p className="text-xs text-muted-foreground mt-1">
              Used when AI doesn't understand customer response
            </p>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
            <Icon name="BarChart3" size={18} />
          </div>
          <h3 className="text-lg font-medium text-foreground">Current Performance</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-foreground">94.2%</div>
            <div className="text-sm text-muted-foreground">Speech Recognition</div>
          </div>
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-foreground">2.3s</div>
            <div className="text-sm text-muted-foreground">Avg Response Time</div>
          </div>
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-foreground">87.5%</div>
            <div className="text-sm text-muted-foreground">Customer Satisfaction</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center space-x-4">
          <Button variant="outline" iconName="RotateCcw" iconPosition="left" iconSize={16}>
            Reset to Defaults
          </Button>
          <Button variant="outline" iconName="TestTube" iconPosition="left" iconSize={16}>
            Test Configuration
          </Button>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            Cancel Changes
          </Button>
          <Button onClick={saveAISettings} iconName="Save" iconPosition="left" iconSize={16}>
            Save AI Settings
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AISettingsTab;