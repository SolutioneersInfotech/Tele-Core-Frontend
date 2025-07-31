import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const TemplateLibrary = ({ templates, selectedTemplate, onSelectTemplate, onCreateNew }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'sales', label: 'Sales' },
    { value: 'product-info', label: 'Product Info' },
    { value: 'lead-conversion', label: 'Lead Conversion' }
  ];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || template.type === categoryFilter;
    return matchesSearch && matchesCategory;
  });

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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="h-full flex flex-col bg-card border-r border-border">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Template Library</h2>
          <Button
            variant="default"
            size="sm"
            onClick={onCreateNew}
            iconName="Plus"
            iconPosition="left"
            iconSize={16}
          >
            New Template
          </Button>
        </div>

        {/* Search */}
        <Input
          type="search"
          placeholder="Search templates..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="mb-4"
        />

        {/* Category Filter */}
        <Select
          options={categoryOptions}
          value={categoryFilter}
          onChange={setCategoryFilter}
          placeholder="Filter by category"
        />
      </div>

      {/* Templates List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredTemplates.length === 0 ? (
          <div className="text-center py-8">
            <Icon name="FileText" size={48} className="mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No templates found</p>
            <p className="text-sm text-muted-foreground mt-1">
              {searchQuery || categoryFilter !== 'all' ?'Try adjusting your search or filters' :'Create your first template to get started'
              }
            </p>
          </div>
        ) : (
          filteredTemplates.map((template) => (
            <div
              key={template.id}
              onClick={() => onSelectTemplate(template)}
              className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 hover:shadow-sm ${
                selectedTemplate?.id === template.id
                  ? 'border-primary bg-primary/5 shadow-sm'
                  : 'border-border bg-card hover:border-primary/50'
              }`}
            >
              {/* Template Header */}
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-medium text-foreground truncate pr-2">
                  {template.title}
                </h3>
                <span className={`px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap ${getTypeColor(template.type)}`}>
                  {template.type.replace('-', ' ')}
                </span>
              </div>

              {/* Template Description */}
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                {template.description}
              </p>

              {/* Template Stats */}
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="text-center">
                  <div className="text-lg font-semibold text-foreground">
                    {template.usageCount}
                  </div>
                  <div className="text-xs text-muted-foreground">Uses</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-success">
                    {template.successRate}%
                  </div>
                  <div className="text-xs text-muted-foreground">Success</div>
                </div>
              </div>

              {/* Average Call Duration */}
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Icon name="Clock" size={12} />
                  <span>Avg: {template.avgDuration}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Icon name="Calendar" size={12} />
                  <span>{formatDate(template.lastModified)}</span>
                </div>
              </div>

              {/* Performance Indicator */}
              <div className="mt-2 w-full bg-muted rounded-full h-1">
                <div
                  className="bg-success h-1 rounded-full transition-all duration-300"
                  style={{ width: `${template.successRate}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Library Stats */}
      <div className="p-4 border-t border-border bg-muted/30">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-sm font-semibold text-foreground">
              {templates.length}
            </div>
            <div className="text-xs text-muted-foreground">Templates</div>
          </div>
          <div>
            <div className="text-sm font-semibold text-success">
              {Math.round(templates.reduce((acc, t) => acc + t.successRate, 0) / templates.length)}%
            </div>
            <div className="text-xs text-muted-foreground">Avg Success</div>
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">
              {templates.reduce((acc, t) => acc + t.usageCount, 0)}
            </div>
            <div className="text-xs text-muted-foreground">Total Uses</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateLibrary;