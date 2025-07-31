import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import FloatingCTA from '../../components/ui/FloatingCTA';
import TemplateLibrary from './components/TemplateLibrary';
import TemplateEditor from './components/TemplateEditor';
import TemplatePreview from './components/TemplatePreview';
import TemplateAnalytics from './components/TemplateAnalytics';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

const CallTemplates = () => {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeTab, setActiveTab] = useState('library'); // 'library' or 'editor'

  // Mock templates data
  useEffect(() => {
    const mockTemplates = [
      {
        id: 1,
        title: "Product Demo Sales Call",
        type: "sales",
        description: "Comprehensive sales call template for product demonstrations with potential customers",
        callContext: `Hello [Customer Name], this is [Your Name] from AI TeleCaller Pro. I hope you're having a great day!\n\nI'm calling because you recently showed interest in our AI-powered telecalling solution. I'd love to take just 10 minutes to show you how our platform can help streamline your sales process and increase your conversion rates by up to 40%.`,
        questions: [
          "What\'s your current process for managing outbound sales calls?",
          "How many calls does your team make per day on average?",
          "What challenges are you facing with your current calling system?",
          "What would be the ideal outcome from a calling solution for your business?",
          "When would be the best time to implement a new system?"
        ],
        closureContext: `Based on what you've shared, I believe AI TeleCaller Pro would be a perfect fit for your needs. I'd like to schedule a personalized demo where I can show you exactly how our platform would work for your specific use case.\n\nWould you prefer a 30-minute demo this week or next week?`,
        desiredOutcome: "Schedule a personalized product demo and qualify the prospect's budget and decision-making timeline",usageCount: 156,successRate: 68,avgDuration: "8:45",
        lastModified: "2025-01-25T10:30:00Z"
      },
      {
        id: 2,
        title: "Lead Qualification Script",type: "lead-conversion",description: "Structured approach to qualify leads and determine their readiness to purchase",
        callContext: `Hi [Lead Name], this is [Your Name] from AI TeleCaller Pro. Thank you for downloading our guide on 'Maximizing Sales Call Efficiency'.\n\nI noticed you're interested in improving your team's calling performance. I'd love to learn more about your current setup and see if there's a way we can help you achieve even better results.`,
        questions: [
          "What prompted you to look into improving your calling process?","How large is your sales team currently?","What\'s your average monthly call volume?",
          "What\'s your current conversion rate from calls to meetings?",
          "What budget range are you considering for a solution like this?"
        ],
        closureContext: `Thank you for sharing that information with me. Based on your responses, it sounds like you're exactly the type of business that sees tremendous value from our platform.\n\nI'd like to send you a customized ROI analysis showing the potential impact for your specific situation. Can I get your email address to send that over?`,
        desiredOutcome: "Qualify the lead's budget, timeline, and decision-making authority while securing contact information for follow-up",usageCount: 203,successRate: 72,avgDuration: "6:30",
        lastModified: "2025-01-24T14:15:00Z"
      },
      {
        id: 3,
        title: "Product Information Call",type: "product-info",description: "Informational call template to educate prospects about product features and benefits",
        callContext: `Hello [Prospect Name], this is [Your Name] from AI TeleCaller Pro. I hope I'm catching you at a good time.\n\nI'm calling to follow up on your inquiry about our AI-powered telecalling platform. I wanted to personally walk you through some of the key features and answer any questions you might have.`,
        questions: [
          "What specific features are most important to you in a calling solution?","Are you currently using any calling or CRM software?","How important is integration with your existing tools?","What size campaigns do you typically run?","Do you need reporting and analytics capabilities?"
        ],
        closureContext: `I hope this information has been helpful in understanding how AI TeleCaller Pro can benefit your business. Our platform is designed specifically for businesses like yours that want to scale their calling efforts efficiently.\n\nWould you like me to send you some additional resources, including case studies from similar companies?`,
        desiredOutcome: "Educate the prospect about product capabilities and identify their specific needs and pain points",usageCount: 89,successRate: 45,avgDuration: "12:20",
        lastModified: "2025-01-23T09:45:00Z"
      },
      {
        id: 4,
        title: "Follow-up After Demo",type: "sales",description: "Post-demonstration follow-up to address concerns and move toward closing",
        callContext: `Hi [Customer Name], this is [Your Name] from AI TeleCaller Pro. I hope you're doing well!\n\nI wanted to follow up on the demo we had last week. I know you mentioned you needed some time to discuss with your team, and I'm curious to hear your thoughts.`,
        questions: [
          "What were your initial impressions of the platform?","Did you have a chance to discuss this with your team?","Are there any specific concerns or questions that came up?","What would need to happen for you to move forward?","What\'s your timeline for making a decision?"
        ],
        closureContext: `I appreciate you taking the time to consider our solution. Based on our conversation, it sounds like AI TeleCaller Pro aligns well with your goals.\n\nI'd like to prepare a customized proposal for you. When would be a good time to present that to you and your team?`,
        desiredOutcome: "Address any remaining objections and secure commitment to move forward with a proposal or trial",
        usageCount: 134,
        successRate: 81,
        avgDuration: "7:15",
        lastModified: "2025-01-22T16:20:00Z"
      },
      {
        id: 5,
        title: "Cold Outreach - Real Estate",
        type: "lead-conversion",
        description: "Cold calling template specifically designed for real estate lead generation",
        callContext: `Hello [Homeowner Name], this is [Your Name] with [Real Estate Company]. I hope you're having a wonderful day.\n\nI'm calling because I've been working with several homeowners in your neighborhood, and I wanted to reach out to see if you've given any thought to your home's current value in today's market.`,
        questions: [
          "Have you been curious about what your home might be worth in today\'s market?",
          "Are you considering any changes to your living situation in the next year or two?",
          "Have you noticed the recent sales activity in your neighborhood?",
          "What would motivate you to consider selling your home?",
          "Would you be interested in a complimentary market analysis?"
        ],
        closureContext: `I really appreciate your time today. The real estate market in your area has been quite active, and I'd love to provide you with a comprehensive market analysis at no cost.\n\nWould you prefer if I stopped by this weekend or would a weekday evening work better for you?`,
        desiredOutcome: "Generate interest in a home valuation and schedule an in-person appointment",
        usageCount: 67,
        successRate: 38,
        avgDuration: "5:45",
        lastModified: "2025-01-21T11:30:00Z"
      }
    ];

    setTemplates(mockTemplates);
  }, []);

  // Check for mobile view
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    if (isMobile) {
      setActiveTab('editor');
    }
  };

  const handleCreateNew = () => {
    const newTemplate = {
      id: Date.now(),
      title: '',
      type: 'sales',
      description: '',
      callContext: '',
      questions: [''],
      closureContext: '',
      desiredOutcome: '',
      usageCount: 0,
      successRate: 0,
      avgDuration: '0:00',
      lastModified: new Date().toISOString()
    };
    setSelectedTemplate(newTemplate);
    if (isMobile) {
      setActiveTab('editor');
    }
  };

  const handleSaveTemplate = (templateData) => {
    if (templateData.id && templates.find(t => t.id === templateData.id)) {
      // Update existing template
      setTemplates(prev => prev.map(t => 
        t.id === templateData.id ? templateData : t
      ));
    } else {
      // Create new template
      const newTemplate = {
        ...templateData,
        id: templateData.id || Date.now(),
        usageCount: 0,
        successRate: 0,
        avgDuration: '0:00',
        description: templateData.callContext.substring(0, 100) + '...'
      };
      setTemplates(prev => [...prev, newTemplate]);
      setSelectedTemplate(newTemplate);
    }
  };

  const handleDeleteTemplate = (templateId) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      setTemplates(prev => prev.filter(t => t.id !== templateId));
      if (selectedTemplate?.id === templateId) {
        setSelectedTemplate(null);
      }
    }
  };

  const handleDuplicateTemplate = (template) => {
    const duplicatedTemplate = {
      ...template,
      id: Date.now(),
      title: `${template.title} (Copy)`,
      usageCount: 0,
      lastModified: new Date().toISOString()
    };
    setTemplates(prev => [...prev, duplicatedTemplate]);
    setSelectedTemplate(duplicatedTemplate);
  };

  const handlePreviewTemplate = (template) => {
    setPreviewTemplate(template);
  };

  const handleClosePreview = () => {
    setPreviewTemplate(null);
  };

  const handleEditFromPreview = () => {
    setPreviewTemplate(null);
    // Template is already selected, just close preview
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar />
      
      <main className="lg:ml-64">
        <div className="h-[calc(100vh-4rem)] flex flex-col">
          {/* Page Header */}
          <div className="bg-card border-b border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Call Templates</h1>
                <p className="text-muted-foreground mt-1">
                  Create and manage reusable calling scripts for consistent campaign execution
                </p>
              </div>
              
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowAnalytics(true)}
                  iconName="BarChart3"
                  iconPosition="left"
                  iconSize={16}
                >
                  Analytics
                </Button>
                
                <Button
                  variant="default"
                  onClick={handleCreateNew}
                  iconName="Plus"
                  iconPosition="left"
                  iconSize={16}
                >
                  New Template
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile Tab Navigation */}
          {isMobile && (
            <div className="bg-card border-b border-border">
              <div className="flex">
                <button
                  onClick={() => setActiveTab('library')}
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                    activeTab === 'library' ?'text-primary border-b-2 border-primary bg-primary/5' :'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon name="Library" size={16} className="inline mr-2" />
                  Library ({templates.length})
                </button>
                <button
                  onClick={() => setActiveTab('editor')}
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                    activeTab === 'editor' ?'text-primary border-b-2 border-primary bg-primary/5' :'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon name="Edit" size={16} className="inline mr-2" />
                  Editor
                </button>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1 flex overflow-hidden">
            {/* Desktop Layout */}
            {!isMobile && (
              <>
                {/* Template Library - Left Panel (30%) */}
                <div className="w-[30%] min-w-[350px] border-r border-border">
                  <TemplateLibrary
                    templates={templates}
                    selectedTemplate={selectedTemplate}
                    onSelectTemplate={handleSelectTemplate}
                    onCreateNew={handleCreateNew}
                  />
                </div>

                {/* Template Editor - Right Panel (70%) */}
                <div className="flex-1">
                  <TemplateEditor
                    template={selectedTemplate}
                    onSave={handleSaveTemplate}
                    onDelete={handleDeleteTemplate}
                    onDuplicate={handleDuplicateTemplate}
                    onPreview={handlePreviewTemplate}
                  />
                </div>
              </>
            )}

            {/* Mobile Layout */}
            {isMobile && (
              <div className="flex-1">
                {activeTab === 'library' && (
                  <TemplateLibrary
                    templates={templates}
                    selectedTemplate={selectedTemplate}
                    onSelectTemplate={handleSelectTemplate}
                    onCreateNew={handleCreateNew}
                  />
                )}
                
                {activeTab === 'editor' && (
                  <TemplateEditor
                    template={selectedTemplate}
                    onSave={handleSaveTemplate}
                    onDelete={handleDeleteTemplate}
                    onDuplicate={handleDuplicateTemplate}
                    onPreview={handlePreviewTemplate}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Template Preview Modal */}
      <TemplatePreview
        template={previewTemplate}
        onClose={handleClosePreview}
        onEdit={handleEditFromPreview}
      />

      {/* Template Analytics Modal */}
      <TemplateAnalytics
        templates={templates}
        isVisible={showAnalytics}
        onClose={() => setShowAnalytics(false)}
      />

      {/* Floating CTA */}
      <FloatingCTA />
    </div>
  );
};

export default CallTemplates;