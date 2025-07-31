import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const ContactsToolbar = ({ 
  searchTerm, 
  onSearchChange, 
  selectedTag, 
  onTagChange, 
  selectedContacts, 
  onImportCSV, 
  onImportVCF, 
  onBulkDelete, 
  onBulkTag,
  onAddContact 
}) => {
  const [bulkTagValue, setBulkTagValue] = useState('');

  const tagOptions = [
    { value: '', label: 'All Tags' },
    { value: 'Lead', label: 'Lead' },
    { value: 'Customer', label: 'Customer' },
    { value: 'Warm', label: 'Warm' },
    { value: 'Cold', label: 'Cold' }
  ];

  const bulkTagOptions = [
    { value: 'Lead', label: 'Lead' },
    { value: 'Customer', label: 'Customer' },
    { value: 'Warm', label: 'Warm' },
    { value: 'Cold', label: 'Cold' }
  ];

  const handleBulkTag = () => {
    if (bulkTagValue && selectedContacts.length > 0) {
      onBulkTag(bulkTagValue);
      setBulkTagValue('');
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 mb-6 shadow-card">
      {/* Main Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        {/* Left Section - Search and Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Input
              type="search"
              placeholder="Search contacts by name, phone, or email..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
            <Icon 
              name="Search" 
              size={18} 
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground pointer-events-none" 
            />
          </div>

          <div className="w-full sm:w-40">
            <Select
              options={tagOptions}
              value={selectedTag}
              onChange={onTagChange}
              placeholder="Filter by tag"
            />
          </div>
        </div>

        {/* Right Section - Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
          <Button
            variant="outline"
            onClick={onImportCSV}
            iconName="Upload"
            iconPosition="left"
            size="sm"
          >
            Import CSV
          </Button>
          
          <Button
            variant="outline"
            onClick={onImportVCF}
            iconName="FileText"
            iconPosition="left"
            size="sm"
          >
            Import VCF
          </Button>

          <Button
            variant="default"
            onClick={onAddContact}
            iconName="Plus"
            iconPosition="left"
            size="sm"
          >
            Add Contact
          </Button>
        </div>
      </div>

      {/* Bulk Actions Toolbar - Shows when contacts are selected */}
      {selectedContacts.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
            <div className="flex items-center space-x-2">
              <div className="flex items-center justify-center w-8 h-8 bg-primary rounded-full">
                <span className="text-sm font-medium text-primary-foreground">
                  {selectedContacts.length}
                </span>
              </div>
              <span className="text-sm font-medium text-foreground">
                {selectedContacts.length} contact{selectedContacts.length !== 1 ? 's' : ''} selected
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
              {/* Bulk Tag Assignment */}
              <div className="flex items-center space-x-2">
                <Select
                  options={bulkTagOptions}
                  value={bulkTagValue}
                  onChange={setBulkTagValue}
                  placeholder="Assign tag"
                  className="w-32"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkTag}
                  disabled={!bulkTagValue}
                  iconName="Tag"
                  iconPosition="left"
                >
                  Apply
                </Button>
              </div>

              {/* Bulk Actions */}
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.href = '/start-call-campaign'}
                  iconName="Phone"
                  iconPosition="left"
                >
                  Start Campaign
                </Button>
                
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={onBulkDelete}
                  iconName="Trash2"
                  iconPosition="left"
                >
                  Delete Selected
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-lg font-semibold text-foreground">2,847</div>
            <div className="text-xs text-muted-foreground">Total Contacts</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-success">1,234</div>
            <div className="text-xs text-muted-foreground">Customers</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-warning">856</div>
            <div className="text-xs text-muted-foreground">Leads</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-primary">757</div>
            <div className="text-xs text-muted-foreground">Warm Prospects</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactsToolbar;