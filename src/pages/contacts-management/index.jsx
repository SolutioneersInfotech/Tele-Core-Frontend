import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import FloatingCTA from '../../components/ui/FloatingCTA';
import ContactsToolbar from './components/ContactsToolbar';
import ContactsTable from './components/ContactsTable';
import ContactCards from './components/ContactCards';
import ImportModal from './components/ImportModal';
import AddContactModal from './components/AddContactModal';
import ConfirmationModal from './components/ConfirmationModal';

import Button from '../../components/ui/Button';

const ContactsManagement = () => {
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'cards'
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);

  // Modal states
  const [importModal, setImportModal] = useState({ isOpen: false, type: 'csv' });
  const [addContactModal, setAddContactModal] = useState({ isOpen: false, editingContact: null });
  const [confirmationModal, setConfirmationModal] = useState({ 
    isOpen: false, 
    title: '', 
    message: '', 
    onConfirm: null 
  });

  // Mock contacts data
  const mockContacts = [
    {
      id: 1,
      name: "John Smith",
      phone: "+1-555-0123",
      email: "john.smith@techcorp.com",
      company: "Tech Corp",
      tag: "Lead",
      lastContact: "2025-01-25T10:30:00Z",
      notes: "Interested in enterprise solution"
    },
    {
      id: 2,
      name: "Sarah Johnson",
      phone: "+1-555-0124",
      email: "sarah.j@salesinc.com",
      company: "Sales Inc",
      tag: "Customer",
      lastContact: "2025-01-24T14:15:00Z",
      notes: "Existing customer, renewal due next month"
    },
    {
      id: 3,
      name: "Mike Wilson",
      phone: "+1-555-0125",
      email: "mike.w@marketingltd.com",
      company: "Marketing Ltd",
      tag: "Warm",
      lastContact: "2025-01-23T09:45:00Z",
      notes: "Showed interest in demo"
    },
    {
      id: 4,
      name: "Lisa Brown",
      phone: "+1-555-0126",
      email: "lisa.brown@consultingco.com",
      company: "Consulting Co",
      tag: "Cold",
      lastContact: "2025-01-22T16:20:00Z",
      notes: "Initial contact made"
    },
    {
      id: 5,
      name: "David Chen",
      phone: "+1-555-0127",
      email: "david.chen@innovate.com",
      company: "Innovate Inc",
      tag: "Lead",
      lastContact: "2025-01-21T11:10:00Z",
      notes: "Requested pricing information"
    },
    {
      id: 6,
      name: "Emily Davis",
      phone: "+1-555-0128",
      email: "emily.davis@growth.com",
      company: "Growth Solutions",
      tag: "Customer",
      lastContact: "2025-01-20T13:30:00Z",
      notes: "Happy customer, potential upsell"
    },
    {
      id: 7,
      name: "Robert Taylor",
      phone: "+1-555-0129",
      email: "robert.t@dynamics.com",
      company: "Dynamics Corp",
      tag: "Warm",
      lastContact: "2025-01-19T15:45:00Z",
      notes: "Scheduled follow-up call"
    },
    {
      id: 8,
      name: "Jennifer Martinez",
      phone: "+1-555-0130",
      email: "jennifer.m@solutions.com",
      company: "Solutions Ltd",
      tag: "Lead",
      lastContact: "2025-01-18T08:20:00Z",
      notes: "Downloaded whitepaper"
    }
  ];

  // Initialize contacts
  useEffect(() => {
    setContacts(mockContacts);
    setFilteredContacts(mockContacts);
  }, []);

  // Filter and search contacts
  useEffect(() => {
    let filtered = contacts;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(contact =>
        contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.phone.includes(searchTerm) ||
        contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.company.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply tag filter
    if (selectedTag) {
      filtered = filtered.filter(contact => contact.tag === selectedTag);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      if (sortField === 'lastContact') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    setFilteredContacts(filtered);
    setCurrentPage(1); // Reset to first page when filtering
  }, [contacts, searchTerm, selectedTag, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredContacts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedContacts = filteredContacts.slice(startIndex, startIndex + itemsPerPage);

  // Contact selection handlers
  const handleSelectContact = (contactId, isSelected) => {
    if (isSelected) {
      setSelectedContacts(prev => [...prev, contactId]);
    } else {
      setSelectedContacts(prev => prev.filter(id => id !== contactId));
    }
  };

  const handleSelectAll = (isSelected) => {
    if (isSelected) {
      setSelectedContacts(paginatedContacts.map(contact => contact.id));
    } else {
      setSelectedContacts([]);
    }
  };

  // Sorting handler
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Contact CRUD operations
  const handleAddContact = () => {
    setAddContactModal({ isOpen: true, editingContact: null });
  };

  const handleEditContact = (contact) => {
    setAddContactModal({ isOpen: true, editingContact: contact });
  };

  const handleSaveContact = (contactData) => {
    if (contactData.id && contacts.find(c => c.id === contactData.id)) {
      // Update existing contact
      setContacts(prev => prev.map(c => c.id === contactData.id ? contactData : c));
    } else {
      // Add new contact
      setContacts(prev => [...prev, { ...contactData, id: Date.now() }]);
    }
  };

  const handleDeleteContact = (contactId) => {
    const contact = contacts.find(c => c.id === contactId);
    setConfirmationModal({
      isOpen: true,
      title: 'Delete Contact',
      message: `Are you sure you want to delete ${contact?.name}? This action cannot be undone.`,
      onConfirm: () => {
        setContacts(prev => prev.filter(c => c.id !== contactId));
        setSelectedContacts(prev => prev.filter(id => id !== contactId));
        setConfirmationModal({ isOpen: false, title: '', message: '', onConfirm: null });
      }
    });
  };

  const handleBulkDelete = () => {
    setConfirmationModal({
      isOpen: true,
      title: 'Delete Selected Contacts',
      message: `Are you sure you want to delete ${selectedContacts.length} selected contacts? This action cannot be undone.`,
      onConfirm: () => {
        setContacts(prev => prev.filter(c => !selectedContacts.includes(c.id)));
        setSelectedContacts([]);
        setConfirmationModal({ isOpen: false, title: '', message: '', onConfirm: null });
      }
    });
  };

  const handleUpdateTag = (contactId, newTag) => {
    setContacts(prev => prev.map(c => 
      c.id === contactId ? { ...c, tag: newTag } : c
    ));
  };

  const handleBulkTag = (tag) => {
    setContacts(prev => prev.map(c => 
      selectedContacts.includes(c.id) ? { ...c, tag } : c
    ));
    setSelectedContacts([]);
  };

  // Import handlers
  const handleImportCSV = () => {
    setImportModal({ isOpen: true, type: 'csv' });
  };

  const handleImportVCF = () => {
    setImportModal({ isOpen: true, type: 'vcf' });
  };

  // Responsive view mode
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setViewMode('cards');
      } else {
        setViewMode('table');
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar />
      
      <main className="lg:ml-64 ">
        <div className="p-6">
          {/* Page Header */}
          <div className="mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Contacts Management</h1>
                <p className="text-muted-foreground mt-1">
                  Organize and manage your calling database efficiently
                </p>
              </div>
              
              <div className="flex items-center space-x-2 mt-4 sm:mt-0">
                {/* View Toggle - Desktop Only */}
                <div className="hidden md:flex items-center bg-muted rounded-lg p-1">
                  <Button
                    variant={viewMode === 'table' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('table')}
                    iconName="Table"
                  />
                  <Button
                    variant={viewMode === 'cards' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('cards')}
                    iconName="Grid3X3"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Toolbar */}
          <ContactsToolbar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedTag={selectedTag}
            onTagChange={setSelectedTag}
            selectedContacts={selectedContacts}
            onImportCSV={handleImportCSV}
            onImportVCF={handleImportVCF}
            onBulkDelete={handleBulkDelete}
            onBulkTag={handleBulkTag}
            onAddContact={handleAddContact}
          />

          {/* Content */}
          {viewMode === 'table' ? (
            <ContactsTable
              contacts={paginatedContacts}
              selectedContacts={selectedContacts}
              onSelectContact={handleSelectContact}
              onSelectAll={handleSelectAll}
              onEditContact={handleEditContact}
              onDeleteContact={handleDeleteContact}
              onUpdateTag={handleUpdateTag}
              sortField={sortField}
              sortDirection={sortDirection}
              onSort={handleSort}
            />
          ) : (
            <ContactCards
              contacts={paginatedContacts}
              selectedContacts={selectedContacts}
              onSelectContact={handleSelectContact}
              onEditContact={handleEditContact}
              onDeleteContact={handleDeleteContact}
              onUpdateTag={handleUpdateTag}
            />
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredContacts.length)} of {filteredContacts.length} contacts
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  iconName="ChevronLeft"
                />
                
                <div className="flex items-center space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <Button
                        key={page}
                        variant={currentPage === page ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        className="w-8 h-8"
                      >
                        {page}
                      </Button>
                    );
                  })}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  iconName="ChevronRight"
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Floating CTA */}
      <FloatingCTA />

      {/* Modals */}
      <ImportModal
        isOpen={importModal.isOpen}
        onClose={() => setImportModal({ isOpen: false, type: 'csv' })}
        type={importModal.type}
      />

      <AddContactModal
        isOpen={addContactModal.isOpen}
        onClose={() => setAddContactModal({ isOpen: false, editingContact: null })}
        onSave={handleSaveContact}
        editingContact={addContactModal.editingContact}
      />

      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={() => setConfirmationModal({ isOpen: false, title: '', message: '', onConfirm: null })}
        onConfirm={confirmationModal.onConfirm}
        title={confirmationModal.title}
        message={confirmationModal.message}
      />
    </div>
  );
};

export default ContactsManagement;