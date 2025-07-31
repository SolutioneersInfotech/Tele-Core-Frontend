import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';

const ContactCards = ({ 
  contacts, 
  selectedContacts, 
  onSelectContact, 
  onEditContact, 
  onDeleteContact,
  onUpdateTag 
}) => {
  const [editingContact, setEditingContact] = useState(null);

  const tagColors = {
    'Lead': 'bg-blue-100 text-blue-800 border-blue-200',
    'Customer': 'bg-green-100 text-green-800 border-green-200',
    'Warm': 'bg-orange-100 text-orange-800 border-orange-200',
    'Cold': 'bg-gray-100 text-gray-800 border-gray-200'
  };

  const handleTagUpdate = (contactId, newTag) => {
    onUpdateTag(contactId, newTag);
    setEditingContact(null);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {contacts.map((contact) => (
        <div 
          key={contact.id}
          className="bg-card border border-border rounded-lg p-4 shadow-card hover:shadow-lg transition-shadow"
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-3 flex-1">
              <Checkbox
                checked={selectedContacts.includes(contact.id)}
                onChange={(e) => onSelectContact(contact.id, e.target.checked)}
              />
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-primary-foreground">
                  {contact.name.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEditContact(contact)}
                className="h-8 w-8"
              >
                <Icon name="Edit2" size={14} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDeleteContact(contact.id)}
                className="h-8 w-8 text-destructive hover:text-destructive"
              >
                <Icon name="Trash2" size={14} />
              </Button>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-3">
            <div>
              <h3 className="font-medium text-foreground text-sm">{contact.name}</h3>
              <p className="text-xs text-muted-foreground">{contact.company}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Icon name="Phone" size={14} className="text-muted-foreground flex-shrink-0" />
                <span className="text-xs text-foreground font-mono">{contact.phone}</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Icon name="Mail" size={14} className="text-muted-foreground flex-shrink-0" />
                <span className="text-xs text-foreground truncate">{contact.email}</span>
              </div>
            </div>

            {/* Tag */}
            <div className="flex items-center justify-between">
              <div>
                {editingContact?.id === contact.id ? (
                  <select
                    value={contact.tag}
                    onChange={(e) => handleTagUpdate(contact.id, e.target.value)}
                    onBlur={() => setEditingContact(null)}
                    className="text-xs px-2 py-1 border border-border rounded-md bg-background"
                    autoFocus
                  >
                    <option value="Lead">Lead</option>
                    <option value="Customer">Customer</option>
                    <option value="Warm">Warm</option>
                    <option value="Cold">Cold</option>
                  </select>
                ) : (
                  <span 
                    className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-md border cursor-pointer ${tagColors[contact.tag]}`}
                    onClick={() => setEditingContact(contact)}
                  >
                    {contact.tag}
                  </span>
                )}
              </div>
              
              <span className="text-xs text-muted-foreground">
                {formatDate(contact.lastContact)}
              </span>
            </div>

            {/* Actions */}
            <div className="pt-2 border-t border-border">
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.href = '/start-call-campaign'}
                  iconName="Phone"
                  iconPosition="left"
                  className="flex-1"
                >
                  Call
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  iconName="MessageSquare"
                  iconPosition="left"
                  className="flex-1"
                >
                  Message
                </Button>
              </div>
            </div>
          </div>
        </div>
      ))}

      {contacts.length === 0 && (
        <div className="col-span-full text-center py-12">
          <Icon name="Users" size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No contacts found</h3>
          <p className="text-muted-foreground mb-4">
            Get started by importing your contacts or adding them manually.
          </p>
          <Button variant="outline" iconName="Plus" iconPosition="left">
            Add Contact
          </Button>
        </div>
      )}
    </div>
  );
};

export default ContactCards;