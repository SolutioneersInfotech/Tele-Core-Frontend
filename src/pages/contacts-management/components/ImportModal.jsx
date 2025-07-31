import React, { useState, useRef } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

import Select from '../../../components/ui/Select';

const ImportModal = ({ isOpen, onClose, type = 'csv' }) => {
  const [step, setStep] = useState(1); // 1: Upload, 2: Column Mapping
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [columnMapping, setColumnMapping] = useState({});
  const [previewData, setPreviewData] = useState([]);
  const fileInputRef = useRef(null);

  const fieldOptions = [
    { value: '', label: 'Skip this column' },
    { value: 'name', label: 'Name' },
    { value: 'phone', label: 'Phone Number' },
    { value: 'email', label: 'Email Address' },
    { value: 'company', label: 'Company' },
    { value: 'tag', label: 'Tag' },
    { value: 'notes', label: 'Notes' }
  ];

  // Mock CSV data for preview
  const mockCsvData = [
    ['John Smith', '+1-555-0123', 'john.smith@email.com', 'Tech Corp', 'Lead'],
    ['Sarah Johnson', '+1-555-0124', 'sarah.j@company.com', 'Sales Inc', 'Customer'],
    ['Mike Wilson', '+1-555-0125', 'mike.w@business.com', 'Marketing Ltd', 'Warm'],
    ['Lisa Brown', '+1-555-0126', 'lisa.brown@firm.com', 'Consulting Co', 'Cold']
  ];

  const mockCsvHeaders = ['Name', 'Phone', 'Email', 'Company', 'Status'];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile);
    // Mock processing - in real app, parse CSV here
    setPreviewData(mockCsvData);
    
    // Initialize column mapping
    const initialMapping = {};
    mockCsvHeaders.forEach((header, index) => {
      const lowerHeader = header.toLowerCase();
      if (lowerHeader.includes('name')) initialMapping[index] = 'name';
      else if (lowerHeader.includes('phone')) initialMapping[index] = 'phone';
      else if (lowerHeader.includes('email')) initialMapping[index] = 'email';
      else if (lowerHeader.includes('company')) initialMapping[index] = 'company';
      else if (lowerHeader.includes('status') || lowerHeader.includes('tag')) initialMapping[index] = 'tag';
      else initialMapping[index] = '';
    });
    setColumnMapping(initialMapping);
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleNext = () => {
    if (step === 1 && file) {
      setStep(2);
    }
  };

  const handleImport = () => {
    // Mock import process
    console.log('Importing with mapping:', columnMapping);
    onClose();
    // Reset state
    setStep(1);
    setFile(null);
    setPreviewData([]);
    setColumnMapping({});
  };

  const handleColumnMappingChange = (columnIndex, fieldValue) => {
    setColumnMapping(prev => ({
      ...prev,
      [columnIndex]: fieldValue
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-modal w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Import {type.toUpperCase()} File
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Step {step} of 2: {step === 1 ? 'Upload File' : 'Map Columns'}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <Icon name="X" size={20} />
          </Button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {step === 1 ? (
            /* Step 1: File Upload */
            <div className="space-y-6">
              {/* Drag and Drop Area */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive 
                    ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Icon 
                  name={type === 'csv' ? 'FileSpreadsheet' : 'FileText'} 
                  size={48} 
                  className="mx-auto text-muted-foreground mb-4" 
                />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  Drop your {type.toUpperCase()} file here
                </h3>
                <p className="text-muted-foreground mb-4">
                  or click to browse and select a file
                </p>
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  iconName="Upload"
                  iconPosition="left"
                >
                  Choose File
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={type === 'csv' ? '.csv' : '.vcf'}
                  onChange={handleFileInputChange}
                  className="hidden"
                />
              </div>

              {/* File Info */}
              {file && (
                <div className="bg-muted rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <Icon name="File" size={20} className="text-primary" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB • {previewData.length} contacts detected
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setFile(null);
                        setPreviewData([]);
                      }}
                    >
                      <Icon name="X" size={16} />
                    </Button>
                  </div>
                </div>
              )}

              {/* Import Guidelines */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Import Guidelines</h4>
                <ul className="text-xs text-blue-800 space-y-1">
                  <li>• Ensure phone numbers include country code (e.g., +1-555-0123)</li>
                  <li>• Email addresses should be valid and properly formatted</li>
                  <li>• Tags should be one of: Lead, Customer, Warm, Cold</li>
                  <li>• Maximum file size: 10MB</li>
                  <li>• Supported formats: {type === 'csv' ? 'CSV with comma separation' : 'VCF version 3.0 or 4.0'}</li>
                </ul>
              </div>
            </div>
          ) : (
            /* Step 2: Column Mapping */
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Column Mapping</h4>
                <p className="text-xs text-blue-800">
                  Map each column from your file to the corresponding contact field. 
                  You can skip columns that you don't want to import.
                </p>
              </div>

              {/* Column Mapping Table */}
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                        File Column
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                        Sample Data
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                        Map to Field
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {mockCsvHeaders.map((header, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3">
                          <span className="text-sm font-medium text-foreground">{header}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-muted-foreground font-mono">
                            {previewData[0]?.[index] || 'N/A'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <Select
                            options={fieldOptions}
                            value={columnMapping[index] || ''}
                            onChange={(value) => handleColumnMappingChange(index, value)}
                            className="w-full"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Preview */}
              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">Preview (First 3 contacts)</h4>
                <div className="space-y-2">
                  {previewData.slice(0, 3).map((row, rowIndex) => (
                    <div key={rowIndex} className="bg-muted rounded-lg p-3">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                        {Object.entries(columnMapping).map(([colIndex, field]) => {
                          if (!field) return null;
                          return (
                            <div key={colIndex}>
                              <span className="font-medium text-muted-foreground">{field}:</span>
                              <span className="ml-1 text-foreground">{row[colIndex]}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border">
          <div className="flex items-center space-x-2">
            {step === 2 && (
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                iconName="ArrowLeft"
                iconPosition="left"
              >
                Back
              </Button>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            {step === 1 ? (
              <Button
                variant="default"
                onClick={handleNext}
                disabled={!file}
                iconName="ArrowRight"
                iconPosition="right"
              >
                Next
              </Button>
            ) : (
              <Button
                variant="default"
                onClick={handleImport}
                iconName="Upload"
                iconPosition="left"
              >
                Import {previewData.length} Contacts
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;