import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import Input from '../../../components/ui/Input';
import { Checkbox } from '../../../components/ui/Checkbox';
import Button from '../../../components/ui/Button';

const ContactSelectionPanel = ({ 
  contacts, 
  selectedContacts, 
  onContactToggle, 
  onSelectAll, 
  onClearAll 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);

  const availableTags = ['Lead', 'Customer', 'Warm', 'Cold', 'VIP', 'Follow-up'];

  const filteredContacts = useMemo(() => {
    return contacts.filter(contact => {
      const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           contact.phone.includes(searchTerm) ||
                           contact.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesTags = selectedTags.length === 0 || 
                         selectedTags.some(tag => contact.tags.includes(tag));
      
      return matchesSearch && matchesTags;
    });
  }, [contacts, searchTerm, selectedTags]);

  const handleTagToggle = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const getTagColor = (tag) => {
    const colors = {
      'Lead': 'bg-blue-100 text-blue-800',
      'Customer': 'bg-green-100 text-green-800',
      'Warm': 'bg-orange-100 text-orange-800',
      'Cold': 'bg-gray-100 text-gray-800',
      'VIP': 'bg-purple-100 text-purple-800',
      'Follow-up': 'bg-yellow-100 text-yellow-800'
    };
    return colors[tag] || 'bg-gray-100 text-gray-800';
  };

  const isAllSelected = filteredContacts.length > 0 && 
    filteredContacts.every(contact => selectedContacts.includes(contact.id));

  const isSomeSelected = filteredContacts.some(contact => selectedContacts.includes(contact.id));

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">
            Select Contacts
          </h3>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Icon name="Users" size={16} />
            <span>{selectedContacts.length} selected</span>
          </div>
        </div>

        {/* Search */}
        <Input
          type="search"
          placeholder="Search contacts by name, phone, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-4"
        />

        {/* Tag Filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          {availableTags.map(tag => (
            <button
              key={tag}
              onClick={() => handleTagToggle(tag)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                selectedTags.includes(tag)
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Bulk Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Checkbox
              checked={isAllSelected}
              indeterminate={isSomeSelected && !isAllSelected}
              onChange={() => isAllSelected ? onClearAll() : onSelectAll(filteredContacts)}
              label="Select all visible"
            />
          </div>
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              disabled={selectedContacts.length === 0}
            >
              Clear All
            </Button>
          </div>
        </div>
      </div>

      {/* Contact List */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredContacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Icon name="Search" size={48} className="text-muted-foreground mb-4" />
            <h4 className="text-lg font-medium text-foreground mb-2">
              No contacts found
            </h4>
            <p className="text-muted-foreground">
              Try adjusting your search or filter criteria
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredContacts.map(contact => (
              <div
                key={contact.id}
                className={`flex items-center p-3 rounded-lg border transition-colors cursor-pointer hover:bg-muted/50 ${
                  selectedContacts.includes(contact.id)
                    ? 'border-primary bg-primary/5' :'border-border'
                }`}
                onClick={() => onContactToggle(contact.id)}
              >
                <Checkbox
                  checked={selectedContacts.includes(contact.id)}
                  onChange={() => onContactToggle(contact.id)}
                  className="mr-3"
                />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-foreground truncate">
                      {contact.name}
                    </h4>
                    <div className="flex items-center space-x-1 ml-2">
                      {contact.tags.map(tag => (
                        <span
                          key={tag}
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTagColor(tag)}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Icon name="Phone" size={14} />
                      <span>{contact.phone}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Icon name="Mail" size={14} />
                      <span className="truncate">{contact.email}</span>
                    </div>
                  </div>
                  
                  {contact.lastCalled && (
                    <div className="flex items-center space-x-1 mt-1 text-xs text-muted-foreground">
                      <Icon name="Clock" size={12} />
                      <span>Last called: {contact.lastCalled}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Stats */}
      <div className="p-4 border-t border-border bg-muted/30">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {filteredContacts.length} contacts visible
          </span>
          <span className="font-medium text-foreground">
            {selectedContacts.length} selected for campaign
          </span>
        </div>
      </div>
    </div>
  );
};

export default ContactSelectionPanel;