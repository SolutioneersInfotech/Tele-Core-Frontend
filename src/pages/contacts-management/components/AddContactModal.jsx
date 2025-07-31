import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const AddContactModal = ({ isOpen, onClose, onSave, editingContact = null }) => {
  const [formData, setFormData] = useState({
    name: editingContact?.name || '',
    phone: editingContact?.phone || '',
    email: editingContact?.email || '',
    company: editingContact?.company || '',
    tag: editingContact?.tag || 'Lead',
    notes: editingContact?.notes || ''
  });

  const [errors, setErrors] = useState({});

  const tagOptions = [
    { value: 'Lead', label: 'Lead' },
    { value: 'Customer', label: 'Customer' },
    { value: 'Warm', label: 'Warm' },
    { value: 'Cold', label: 'Cold' }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      const contactData = {
        ...formData,
        id: editingContact?.id || Date.now(),
        lastContact: editingContact?.lastContact || new Date().toISOString()
      };
      
      onSave(contactData);
      handleClose();
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      phone: '',
      email: '',
      company: '',
      tag: 'Lead',
      notes: ''
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-modal w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-semibold text-foreground">
            {editingContact ? 'Edit Contact' : 'Add New Contact'}
          </h2>
          <Button variant="ghost" size="icon" onClick={handleClose}>
            <Icon name="X" size={20} />
          </Button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-4">
          <Input
            label="Full Name"
            type="text"
            placeholder="Enter contact name"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            error={errors.name}
            required
          />

          <Input
            label="Phone Number"
            type="tel"
            placeholder="+1-555-0123"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            error={errors.phone}
            required
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="contact@company.com"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            error={errors.email}
            required
          />

          <Input
            label="Company"
            type="text"
            placeholder="Company name (optional)"
            value={formData.company}
            onChange={(e) => handleInputChange('company', e.target.value)}
          />

          <Select
            label="Tag"
            options={tagOptions}
            value={formData.tag}
            onChange={(value) => handleInputChange('tag', value)}
            required
          />

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Notes
            </label>
            <textarea
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
              rows={3}
              placeholder="Additional notes about this contact..."
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-border">
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button 
            variant="default" 
            onClick={handleSave}
            iconName="Save"
            iconPosition="left"
          >
            {editingContact ? 'Update Contact' : 'Add Contact'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AddContactModal;