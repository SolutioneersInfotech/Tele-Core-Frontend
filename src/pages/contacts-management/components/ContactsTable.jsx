import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';

const ContactsTable = ({ 
  contacts, 
  selectedContacts, 
  onSelectContact, 
  onSelectAll, 
  onEditContact, 
  onDeleteContact,
  onUpdateTag,
  sortField,
  sortDirection,
  onSort
}) => {
  const [editingContact, setEditingContact] = useState(null);
  const [contextMenu, setContextMenu] = useState({ show: false, x: 0, y: 0, contact: null });

  const tagColors = {
    'Lead': 'bg-blue-100 text-blue-800 border-blue-200',
    'Customer': 'bg-green-100 text-green-800 border-green-200',
    'Warm': 'bg-orange-100 text-orange-800 border-orange-200',
    'Cold': 'bg-gray-100 text-gray-800 border-gray-200'
  };

  const handleRightClick = (e, contact) => {
    e.preventDefault();
    setContextMenu({
      show: true,
      x: e.clientX,
      y: e.clientY,
      contact
    });
  };

  const handleContextMenuAction = (action) => {
    if (contextMenu.contact) {
      switch (action) {
        case 'edit':
          setEditingContact(contextMenu.contact);
          break;
        case 'delete':
          onDeleteContact(contextMenu.contact.id);
          break;
        case 'call':
          // Handle call action
          break;
      }
    }
    setContextMenu({ show: false, x: 0, y: 0, contact: null });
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

  const getSortIcon = (field) => {
    if (sortField !== field) return 'ArrowUpDown';
    return sortDirection === 'asc' ? 'ArrowUp' : 'ArrowDown';
  };

  return (
    <>
      <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="w-12 px-4 py-3">
                  <Checkbox
                    checked={selectedContacts.length === contacts.length && contacts.length > 0}
                    indeterminate={selectedContacts.length > 0 && selectedContacts.length < contacts.length}
                    onChange={(e) => onSelectAll(e.target.checked)}
                  />
                </th>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium text-foreground cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => onSort('name')}
                >
                  <div className="flex items-center space-x-2">
                    <span>Name</span>
                    <Icon name={getSortIcon('name')} size={14} />
                  </div>
                </th>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium text-foreground cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => onSort('phone')}
                >
                  <div className="flex items-center space-x-2">
                    <span>Phone</span>
                    <Icon name={getSortIcon('phone')} size={14} />
                  </div>
                </th>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium text-foreground cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => onSort('email')}
                >
                  <div className="flex items-center space-x-2">
                    <span>Email</span>
                    <Icon name={getSortIcon('email')} size={14} />
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                  Tag
                </th>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium text-foreground cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => onSort('lastContact')}
                >
                  <div className="flex items-center space-x-2">
                    <span>Last Contact</span>
                    <Icon name={getSortIcon('lastContact')} size={14} />
                  </div>
                </th>
                <th className="px-4 py-3 text-center text-sm font-medium text-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {contacts.map((contact) => (
                <tr 
                  key={contact.id}
                  className="hover:bg-muted/50 transition-colors"
                  onContextMenu={(e) => handleRightClick(e, contact)}
                >
                  <td className="px-4 py-3">
                    <Checkbox
                      checked={selectedContacts.includes(contact.id)}
                      onChange={(e) => onSelectContact(contact.id, e.target.checked)}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary-foreground">
                          {contact.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{contact.name}</p>
                        <p className="text-xs text-muted-foreground">{contact.company}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <Icon name="Phone" size={14} className="text-muted-foreground" />
                      <span className="text-sm text-foreground font-mono">{contact.phone}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <Icon name="Mail" size={14} className="text-muted-foreground" />
                      <span className="text-sm text-foreground">{contact.email}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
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
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-muted-foreground">
                      {formatDate(contact.lastContact)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center space-x-1">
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {contacts.length === 0 && (
          <div className="text-center py-12">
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

      {/* Context Menu */}
      {contextMenu.show && (
        <div 
          className="fixed bg-popover border border-border rounded-md shadow-modal py-1 z-50"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onMouseLeave={() => setContextMenu({ show: false, x: 0, y: 0, contact: null })}
        >
          <button
            className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center space-x-2"
            onClick={() => handleContextMenuAction('edit')}
          >
            <Icon name="Edit2" size={14} />
            <span>Edit Contact</span>
          </button>
          <button
            className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center space-x-2"
            onClick={() => handleContextMenuAction('call')}
          >
            <Icon name="Phone" size={14} />
            <span>Start Call</span>
          </button>
          <button
            className="w-full px-4 py-2 text-left text-sm hover:bg-muted text-destructive flex items-center space-x-2"
            onClick={() => handleContextMenuAction('delete')}
          >
            <Icon name="Trash2" size={14} />
            <span>Delete</span>
          </button>
        </div>
      )}
    </>
  );
};

export default ContactsTable;