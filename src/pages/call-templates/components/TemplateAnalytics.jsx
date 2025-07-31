import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import Icon from '../../../components/AppIcon';

const TemplateAnalytics = ({ templates, isVisible, onClose }) => {
  if (!isVisible) return null;

  // Mock analytics data
  const usageOverTime = [
    { month: 'Jan', sales: 45, productInfo: 32, leadConversion: 28 },
    { month: 'Feb', sales: 52, productInfo: 38, leadConversion: 35 },
    { month: 'Mar', sales: 48, productInfo: 42, leadConversion: 31 },
    { month: 'Apr', sales: 61, productInfo: 45, leadConversion: 38 },
    { month: 'May', sales: 55, productInfo: 48, leadConversion: 42 },
    { month: 'Jun', sales: 67, productInfo: 52, leadConversion: 45 }
  ];

  const successRateData = templates.map(template => ({
    name: template.title.length > 15 ? template.title.substring(0, 15) + '...' : template.title,
    successRate: template.successRate,
    usageCount: template.usageCount
  }));

  const typeDistribution = [
    { name: 'Sales', value: templates.filter(t => t.type === 'sales').length, color: '#10B981' },
    { name: 'Product Info', value: templates.filter(t => t.type === 'product-info').length, color: '#F59E0B' },
    { name: 'Lead Conversion', value: templates.filter(t => t.type === 'lead-conversion').length, color: '#1E40AF' }
  ];

  const totalUsage = templates.reduce((acc, t) => acc + t.usageCount, 0);
  const avgSuccessRate = Math.round(templates.reduce((acc, t) => acc + t.successRate, 0) / templates.length);
  const topPerformer = templates.reduce((prev, current) => 
    (prev.successRate > current.successRate) ? prev : current
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-modal max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <Icon name="BarChart3" size={24} className="text-primary" />
            <div>
              <h2 className="text-lg font-semibold text-foreground">Template Analytics</h2>
              <p className="text-sm text-muted-foreground">Performance insights and usage statistics</p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted rounded-md transition-colors"
          >
            <Icon name="X" size={20} className="text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-80px)]">
          <div className="p-6 space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Icon name="FileText" size={20} className="text-primary" />
                  <span className="text-sm font-medium text-muted-foreground">Total Templates</span>
                </div>
                <div className="text-2xl font-bold text-foreground">{templates.length}</div>
              </div>
              
              <div className="bg-success/5 border border-success/20 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Icon name="TrendingUp" size={20} className="text-success" />
                  <span className="text-sm font-medium text-muted-foreground">Avg Success Rate</span>
                </div>
                <div className="text-2xl font-bold text-foreground">{avgSuccessRate}%</div>
              </div>
              
              <div className="bg-accent/5 border border-accent/20 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Icon name="Phone" size={20} className="text-accent" />
                  <span className="text-sm font-medium text-muted-foreground">Total Usage</span>
                </div>
                <div className="text-2xl font-bold text-foreground">{totalUsage.toLocaleString()}</div>
              </div>
              
              <div className="bg-secondary/5 border border-secondary/20 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Icon name="Award" size={20} className="text-secondary" />
                  <span className="text-sm font-medium text-muted-foreground">Top Performer</span>
                </div>
                <div className="text-sm font-bold text-foreground truncate">{topPerformer.title}</div>
                <div className="text-xs text-success">{topPerformer.successRate}% success</div>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Usage Over Time */}
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="text-md font-semibold text-foreground mb-4">Template Usage Over Time</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={usageOverTime}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis dataKey="month" stroke="var(--color-muted-foreground)" />
                      <YAxis stroke="var(--color-muted-foreground)" />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'var(--color-popover)',
                          border: '1px solid var(--color-border)',
                          borderRadius: '6px'
                        }}
                      />
                      <Line type="monotone" dataKey="sales" stroke="#10B981" strokeWidth={2} />
                      <Line type="monotone" dataKey="productInfo" stroke="#F59E0B" strokeWidth={2} />
                      <Line type="monotone" dataKey="leadConversion" stroke="#1E40AF" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Template Type Distribution */}
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="text-md font-semibold text-foreground mb-4">Template Type Distribution</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={typeDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {typeDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center space-x-4 mt-4">
                  {typeDistribution.map((item, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm text-muted-foreground">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Success Rate Comparison */}
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-md font-semibold text-foreground mb-4">Template Success Rate Comparison</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={successRateData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="name" stroke="var(--color-muted-foreground)" />
                    <YAxis stroke="var(--color-muted-foreground)" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'var(--color-popover)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '6px'
                      }}
                    />
                    <Bar dataKey="successRate" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Performance Insights */}
            <div className="bg-muted/30 rounded-lg p-4">
              <h3 className="text-md font-semibold text-foreground mb-4 flex items-center space-x-2">
                <Icon name="Lightbulb" size={20} />
                <span>Performance Insights</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-foreground">Top Performing Templates</h4>
                  {templates
                    .sort((a, b) => b.successRate - a.successRate)
                    .slice(0, 3)
                    .map((template, index) => (
                      <div key={template.id} className="flex items-center justify-between p-2 bg-card rounded">
                        <span className="text-sm text-foreground">{template.title}</span>
                        <span className="text-sm font-medium text-success">{template.successRate}%</span>
                      </div>
                    ))}
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-foreground">Most Used Templates</h4>
                  {templates
                    .sort((a, b) => b.usageCount - a.usageCount)
                    .slice(0, 3)
                    .map((template, index) => (
                      <div key={template.id} className="flex items-center justify-between p-2 bg-card rounded">
                        <span className="text-sm text-foreground">{template.title}</span>
                        <span className="text-sm font-medium text-accent">{template.usageCount} uses</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateAnalytics;