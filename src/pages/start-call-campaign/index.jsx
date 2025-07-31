import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import ContactSelectionPanel from './components/ContactSelectionPanel';
import TemplateSelectionPanel from './components/TemplateSelectionPanel';
import CampaignSummaryPanel from './components/CampaignSummaryPanel';
import StepIndicator from './components/StepIndicator';
import Sidebar from '../../components/ui/Sidebar';


const StartCallCampaignModal = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isStarting, setIsStarting] = useState(false);

  // Mock contacts data
  const contacts = [
    {
      id: 1,
      name: "Sarah Johnson",
      phone: "+1 (555) 123-4567",
      email: "sarah.johnson@email.com",
      tags: ["Lead", "Warm"],
      lastCalled: "2025-01-25"
    },
    {
      id: 2,
      name: "Michael Chen",
      phone: "+1 (555) 234-5678",
      email: "michael.chen@company.com",
      tags: ["Customer", "VIP"],
      lastCalled: "2025-01-20"
    },
    {
      id: 3,
      name: "Emily Rodriguez",
      phone: "+1 (555) 345-6789",
      email: "emily.rodriguez@business.com",
      tags: ["Lead", "Cold"],
      lastCalled: null
    },
    {
      id: 4,
      name: "David Thompson",
      phone: "+1 (555) 456-7890",
      email: "david.thompson@corp.com",
      tags: ["Customer", "Follow-up"],
      lastCalled: "2025-01-28"
    },
    {
      id: 5,
      name: "Lisa Wang",
      phone: "+1 (555) 567-8901",
      email: "lisa.wang@startup.com",
      tags: ["Lead", "Warm"],
      lastCalled: "2025-01-22"
    },
    {
      id: 6,
      name: "Robert Miller",
      phone: "+1 (555) 678-9012",
      email: "robert.miller@enterprise.com",
      tags: ["Customer", "VIP"],
      lastCalled: "2025-01-26"
    },
    {
      id: 7,
      name: "Jennifer Davis",
      phone: "+1 (555) 789-0123",
      email: "jennifer.davis@agency.com",
      tags: ["Lead", "Cold"],
      lastCalled: null
    },
    {
      id: 8,
      name: "Christopher Lee",
      phone: "+1 (555) 890-1234",
      email: "christopher.lee@tech.com",
      tags: ["Customer", "Follow-up"],
      lastCalled: "2025-01-24"
    }
  ];

  // Mock templates data
  const templates = [
    {
      id: 1,
      title: "Product Demo Outreach",
      type: "Sales",
      description: "Introduce our latest product features and schedule a personalized demo session with potential customers.",
      callContext: `Hello [Contact Name], this is [Your Name] from AI TeleCaller Pro. I hope you're having a great day!\n\nI'm reaching out because I noticed your company might benefit from our latest AI-powered calling solution that's helping businesses increase their sales conversion rates by up to 40%.\n\nI'd love to show you a quick 15-minute demo of how this could work specifically for your business.`,
      questions: [
        "What\'s your current process for managing customer outreach?",
        "How many calls does your team typically make per day?",
        "What\'s your biggest challenge with phone-based sales?",
        "Would you be interested in seeing how AI can automate your calling process?",
        "When would be a good time for a brief demo this week?"
      ],
      desiredOutcome: "Schedule a product demo and qualify the prospect's interest level and budget for our AI calling solution.",
      usageCount: 156,
      successRate: 78,
      avgDuration: "8m"
    },
    {
      id: 2,
      title: "Lead Qualification Call",
      type: "Lead Conversion",
      description: "Qualify incoming leads and determine their readiness to purchase our services.",
      callContext: `Hi [Contact Name], thank you for your interest in AI TeleCaller Pro!\n\nI see you downloaded our pricing guide and wanted to personally reach out to answer any questions you might have and see if we're a good fit for your business needs.\n\nI have about 10 minutes - would now be a good time to chat?`,
      questions: [
        "What prompted you to look into AI calling solutions?",
        "How large is your sales team currently?",
        "What\'s your monthly call volume?",
        "What\'s your timeline for implementing a new solution?",
        "What\'s your budget range for this type of technology?"
      ],
      desiredOutcome: "Qualify the lead's budget, timeline, and decision-making authority to determine if they should move to the sales pipeline.",usageCount: 203,successRate: 85,avgDuration: "6m"
    },
    {
      id: 3,
      title: "Customer Follow-up",type: "Follow-up",description: "Follow up with existing customers to ensure satisfaction and identify upselling opportunities.",
      callContext: `Hello [Contact Name], this is [Your Name] from AI TeleCaller Pro.\n\nI wanted to personally check in with you since you've been using our platform for the past few months. How has your experience been so far?\n\nI also have some exciting updates about new features that might interest you.`,
      questions: [
        "How has AI TeleCaller Pro been working for your team?","Have you seen the results you were hoping for?","Are there any challenges or areas where you need support?","Would you be interested in hearing about our new advanced analytics features?","Is there anything else we can do to help you get even better results?"
      ],
      desiredOutcome: "Ensure customer satisfaction, identify any issues, and present relevant upselling opportunities for additional features or services.",usageCount: 89,successRate: 92,avgDuration: "12m"
    },
    {
      id: 4,
      title: "Product Information Call",type: "Product Info",description: "Provide detailed information about our AI calling features and pricing options.",
      callContext: `Hi [Contact Name], I'm calling from AI TeleCaller Pro regarding your inquiry about our AI-powered calling solution.\n\nI understand you're looking for more information about how our platform works and what it could do for your business.\n\nI'd be happy to walk you through the key features and answer any questions you have.`,
      questions: [
        "What specific features are you most interested in learning about?","How do you currently handle your outbound calling?","What size team would be using this solution?","Do you have any integration requirements with existing CRM systems?","Would you like me to send you a detailed feature comparison and pricing sheet?"
      ],
      desiredOutcome: "Educate the prospect about our product capabilities and move them toward requesting a demo or trial.",usageCount: 134,successRate: 71,avgDuration: "10m"
    },
    {
      id: 5,
      title: "Support Check-in",type: "Support",description: "Proactive support call to help customers maximize their platform usage.",
      callContext: `Hello [Contact Name], this is [Your Name] from the AI TeleCaller Pro support team.\n\nI noticed you recently started using our platform, and I wanted to reach out personally to make sure everything is going smoothly and see if you need any assistance getting the most out of your investment.\n\nDo you have a few minutes to chat?`,
      questions: [
        "How has the onboarding process been for you and your team?","Are you able to access all the features you need?","Have you had a chance to try our template library?","Is there any specific training or support documentation that would be helpful?","What questions can I answer to help you succeed with the platform?"
      ],
      desiredOutcome: "Ensure successful customer onboarding, prevent churn, and identify opportunities to provide additional value through training or support.",usageCount: 67,successRate: 88,avgDuration: "15m"
    }
  ];

  // Handle contact selection
  const handleContactToggle = (contactId) => {
    setSelectedContacts(prev => 
      prev.includes(contactId)
        ? prev.filter(id => id !== contactId)
        : [...prev, contactId]
    );
  };

  const handleSelectAll = (filteredContacts) => {
    const filteredIds = filteredContacts.map(contact => contact.id);
    setSelectedContacts(prev => {
      const newIds = filteredIds.filter(id => !prev.includes(id));
      return [...prev, ...newIds];
    });
  };

  const handleClearAll = () => {
    setSelectedContacts([]);
  };

  // Handle template selection
  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
  };

  // Handle step navigation
  const handleStepClick = (step) => {
    if (step <= currentStep) {
      setCurrentStep(step);
    }
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Handle campaign start
  const handleStartCampaign = async (campaignData) => {
    setIsStarting(true);
    
    // Simulate API call
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Navigate to dashboard with success message
      navigate('/dashboard', { 
        state: { 
          message: `Campaign "${campaignData.name}" started successfully with ${campaignData.contactIds.length} contacts!`,
          type: 'success'
        }
      });
    } catch (error) {
      console.error('Failed to start campaign:', error);
      setIsStarting(false);
    }
  };

  // Handle modal close
  const handleClose = () => {
    navigate(-1);
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
      if (e.key === 'ArrowRight' && currentStep < 3) {
        handleNext();
      }
      if (e.key === 'ArrowLeft' && currentStep > 1) {
        handlePrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStep]);

  // Auto-advance to next step when requirements are met
  useEffect(() => {
    if (currentStep === 1 && selectedContacts.length > 0) {
      // Auto-advance after contact selection
    }
    if (currentStep === 2 && selectedTemplate) {
      // Auto-advance after template selection
    }
  }, [selectedContacts, selectedTemplate, currentStep]);

  return (
    // <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="lg:ml-64">
        <Sidebar />
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-border bg-card">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
              <Icon name="Phone" size={20} color="white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                Start Call Campaign
              </h2>
              <p className="text-sm text-muted-foreground">
                Set up your AI-powered calling campaign in 3 easy steps
              </p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <Icon name="X" size={24} />
          </Button>
        </div>

        {/* Step Indicator */}
        <StepIndicator 
          currentStep={currentStep} 
          onStepClick={handleStepClick}
        />

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Step 1: Contact Selection */}
          {currentStep === 1 && (
            <div className="w-full">
              <ContactSelectionPanel
                contacts={contacts}
                selectedContacts={selectedContacts}
                onContactToggle={handleContactToggle}
                onSelectAll={handleSelectAll}
                onClearAll={handleClearAll}
              />
            </div>
          )}

          {/* Step 2: Template Selection */}
          {currentStep === 2 && (
            <div className="w-full">
              <TemplateSelectionPanel
                templates={templates}
                selectedTemplate={selectedTemplate}
                onTemplateSelect={handleTemplateSelect}
              />
            </div>
          )}

          {/* Step 3: Campaign Summary */}
          {currentStep === 3 && (
            <div className="w-full">
              <CampaignSummaryPanel
                selectedContacts={selectedContacts}
                selectedTemplate={selectedTemplate}
                contacts={contacts}
                onStartCampaign={handleStartCampaign}
                isStarting={isStarting}
              />
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border bg-card">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
              iconName="ChevronLeft"
              iconPosition="left"
            >
              Previous
            </Button>
            
            {currentStep < 3 && (
              <Button
                variant="default"
                onClick={handleNext}
                disabled={
                  (currentStep === 1 && selectedContacts.length === 0) ||
                  (currentStep === 2 && !selectedTemplate)
                }
                iconName="ChevronRight"
                iconPosition="right"
              >
                Next
              </Button>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-sm text-muted-foreground">
              {selectedContacts.length > 0 && (
                <span className="mr-4">
                  {selectedContacts.length} contacts selected
                </span>
              )}
              {selectedTemplate && (
                <span>
                  Template: {selectedTemplate.title}
                </span>
              )}
            </div>
            
            <Button
              variant="ghost"
              onClick={handleClose}
              disabled={isStarting}
            >
              Cancel
            </Button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-muted">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${(currentStep / 3) * 100}%` }}
          />
        </div>
      </div>
    // </div>
  );
};

export default StartCallCampaignModal;