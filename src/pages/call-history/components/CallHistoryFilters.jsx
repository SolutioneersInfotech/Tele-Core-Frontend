import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const CallHistoryFilters = ({ onFiltersChange, onExportCSV, totalRecords }) => {
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    status: '',
    template: '',
    outcome: '',
    search: ''
  });

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'failed', label: 'Failed' }
  ];

  const templateOptions = [
    { value: '', label: 'All Templates' },
    { value: 'sales-intro', label: 'Sales Introduction' },
    { value: 'product-demo', label: 'Product Demo' },
    { value: 'lead-qualification', label: 'Lead Qualification' },
    { value: 'follow-up', label: 'Follow-up Call' },
    { value: 'customer-survey', label: 'Customer Survey' }
  ];

  const outcomeOptions = [
    { value: '', label: 'All Outcomes' },
    { value: 'interested', label: 'Interested' },
    { value: 'not-interested', label: 'Not Interested' },
    { value: 'callback-requested', label: 'Callback Requested' },
    { value: 'voicemail', label: 'Voicemail' },
    { value: 'no-answer', label: 'No Answer' },
    { value: 'wrong-number', label: 'Wrong Number' }
  ];

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      dateFrom: '',
      dateTo: '',
      status: '',
      template: '',
      outcome: '',
      search: ''
    };
    setFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '');

  return (
    <div className="bg-card border border-border rounded-lg p-6 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Icon name="Filter" size={20} className="text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">Filter Call History</h2>
          {hasActiveFilters && (
            <span className="inline-flex items-center px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
              Active
            </span>
          )}
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-sm text-muted-foreground">
            {totalRecords.toLocaleString()} total records
          </span>
          <Button
            variant="outline"
            onClick={onExportCSV}
            iconName="Download"
            iconPosition="left"
            className="hidden sm:flex"
          >
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={onExportCSV}
            className="sm:hidden"
          >
            <Icon name="Download" size={16} />
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-4">
        <Input
          type="search"
          placeholder="Search by contact name, phone number, or notes..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="w-full"
        />
      </div>

      {/* Filter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-4">
        {/* Date From */}
        <Input
          type="date"
          label="From Date"
          value={filters.dateFrom}
          onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
        />

        {/* Date To */}
        <Input
          type="date"
          label="To Date"
          value={filters.dateTo}
          onChange={(e) => handleFilterChange('dateTo', e.target.value)}
        />

        {/* Status Filter */}
        <Select
          label="Status"
          options={statusOptions}
          value={filters.status}
          onChange={(value) => handleFilterChange('status', value)}
        />

        {/* Template Filter */}
        <Select
          label="Template"
          options={templateOptions}
          value={filters.template}
          onChange={(value) => handleFilterChange('template', value)}
          searchable
        />

        {/* Outcome Filter */}
        <Select
          label="Outcome"
          options={outcomeOptions}
          value={filters.outcome}
          onChange={(value) => handleFilterChange('outcome', value)}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {hasActiveFilters && (
            <Button
              variant="ghost"
              onClick={handleClearFilters}
              iconName="X"
              iconPosition="left"
              size="sm"
            >
              Clear All Filters
            </Button>
          )}
        </div>

        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Icon name="Clock" size={14} />
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>
    </div>
  );
};

export default CallHistoryFilters;