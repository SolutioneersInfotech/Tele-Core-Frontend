import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const AIInsightsPanel = () => {
  const [activeTab, setActiveTab] = useState('insights');

  const insights = [
    {
      id: 1,
      type: 'performance',
      title: 'Peak Performance Hours',
      description: `Your team achieves 23% higher success rates between 10 AM - 12 PM.\nConsider scheduling more calls during this window.`,
      priority: 'high',
      icon: 'TrendingUp',
      action: 'Schedule More Calls'
    },
    {
      id: 2,
      type: 'template',
      title: 'Template Optimization',
      description: `"Product Demo" template shows 34% better conversion when calls are under 8 minutes.\nConsider shortening the script.`,
      priority: 'medium',
      icon: 'FileText',
      action: 'Edit Template'
    },
    {
      id: 3,
      type: 'contact',
      title: 'Contact Segmentation',
      description: `Leads tagged as "Warm" have 67% higher success rates.\nFocus on warming up cold leads before calling.`,
      priority: 'medium',
      icon: 'Users',
      action: 'View Contacts'
    },
    {
      id: 4,
      type: 'timing',
      title: 'Call Timing Pattern',
      description: `Tuesday and Thursday show 18% better response rates.\nAvoid Monday morning and Friday afternoon calls.`,
      priority: 'low',
      icon: 'Calendar',
      action: 'View Schedule'
    }
  ];

  const recommendations = [
    {
      id: 1,
      title: 'Increase Call Volume',
      description: 'You\'re 15% below your weekly target. Consider adding 2-3 more calling sessions.',
      impact: 'High',
      effort: 'Low'
    },
    {
      id: 2,
      title: 'Update Contact Tags',
      description: '342 contacts lack proper tags. Better segmentation improves success rates.',
      impact: 'Medium',
      effort: 'Medium'
    },
    {
      id: 3,
      title: 'Template A/B Testing',
      description: 'Test variations of your top-performing templates to optimize conversion.',
      impact: 'High',
      effort: 'High'
    }
  ];

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'text-error',
      medium: 'text-warning',
      low: 'text-success'
    };
    return colors[priority] || 'text-muted-foreground';
  };

  const getPriorityBg = (priority) => {
    const colors = {
      high: 'bg-error/10 border-error/20',
      medium: 'bg-warning/10 border-warning/20',
      low: 'bg-success/10 border-success/20'
    };
    return colors[priority] || 'bg-muted/10 border-border';
  };

  const getImpactColor = (impact) => {
    const colors = {
      High: 'text-error',
      Medium: 'text-warning',
      Low: 'text-success'
    };
    return colors[impact] || 'text-muted-foreground';
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Icon name="Brain" size={20} className="text-primary" />
          <h3 className="text-lg font-semibold text-foreground">AI Insights</h3>
        </div>
        <div className="flex space-x-1 bg-muted rounded-lg p-1">
          <button
            onClick={() => setActiveTab('insights')}
            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'insights' ?'bg-card text-foreground shadow-sm' :'text-muted-foreground hover:text-foreground'
            }`}
          >
            Insights
          </button>
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'recommendations' ?'bg-card text-foreground shadow-sm' :'text-muted-foreground hover:text-foreground'
            }`}
          >
            Actions
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {activeTab === 'insights' ? (
          <div className="space-y-4">
            {insights.map((insight) => (
              <div 
                key={insight.id} 
                className={`p-4 rounded-lg border ${getPriorityBg(insight.priority)}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Icon name={insight.icon} size={16} className="text-primary" />
                    <h4 className="font-medium text-foreground">{insight.title}</h4>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${getPriorityColor(insight.priority)} bg-current/10`}>
                    {insight.priority.toUpperCase()}
                  </span>
                </div>
                
                <p className="text-sm text-muted-foreground mb-3 whitespace-pre-line">
                  {insight.description}
                </p>
                
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                >
                  {insight.action}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((rec) => (
              <div key={rec.id} className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-foreground">{rec.title}</h4>
                  <div className="flex items-center space-x-2">
                    <span className={`text-xs font-medium ${getImpactColor(rec.impact)}`}>
                      {rec.impact} Impact
                    </span>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mb-3">
                  {rec.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Effort: {rec.effort}
                  </span>
                  <Button variant="ghost" size="sm" className="text-xs">
                    Take Action
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span className="text-xs text-muted-foreground">AI Analysis Active</span>
          </div>
          <span className="text-xs text-muted-foreground">
            Updated 2 min ago
          </span>
        </div>
      </div>
    </div>
  );
};

export default AIInsightsPanel;