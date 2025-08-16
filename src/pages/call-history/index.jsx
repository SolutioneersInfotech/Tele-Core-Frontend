import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import FloatingCTA from '../../components/ui/FloatingCTA';
import CallHistoryFilters from './components/CallHistoryFilters';
import CallHistoryTable from './components/CallHistoryTable';
import AudioPlayerModal from './components/AudioPlayerModal';
import CallHistoryPagination from './components/CallHistoryPagination';
import CallHistoryStats from './components/CallHistoryStats';
import { useRecordings } from 'api/hook/getTwilioCallRecording';

const CallHistory = () => {
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    status: '',
    template: '',
    outcome: '',
    search: ''
  });
  
  const [selectedCalls, setSelectedCalls] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortConfig, setSortConfig] = useState({ key: 'dateTime', direction: 'desc' });
  const [audioModalData, setAudioModalData] = useState(null);
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);

  // Mock call history data
  const mockCallHistory = [
    {
      id: 1,
      contactName: "Sarah Johnson",
      phoneNumber: "+1 (555) 123-4567",
      dateTime: "2025-01-29T09:30:00Z",
      templateName: "Sales Introduction",
      duration: 245,
      status: "completed",
      outcome: "interested",
      hasRecording: true,
      notes: "Showed interest in premium package"
    },
    {
      id: 2,
      contactName: "Michael Chen",
      phoneNumber: "+1 (555) 234-5678",
      dateTime: "2025-01-29T10:15:00Z",
      templateName: "Product Demo",
      duration: 180,
      status: "completed",
      outcome: "callback-requested",
      hasRecording: true,
      notes: "Requested callback for technical questions"
    },
    {
      id: 3,
      contactName: "Emily Rodriguez",
      phoneNumber: "+1 (555) 345-6789",
      dateTime: "2025-01-29T11:00:00Z",
      templateName: "Lead Qualification",
      duration: 0,
      status: "failed",
      outcome: "no-answer",
      hasRecording: false,
      notes: "No answer, voicemail left"
    },
    {
      id: 4,
      contactName: "David Thompson",
      phoneNumber: "+1 (555) 456-7890",
      dateTime: "2025-01-29T11:45:00Z",
      templateName: "Follow-up Call",
      duration: 320,
      status: "completed",
      outcome: "interested",
      hasRecording: true,
      notes: "Ready to proceed with purchase"
    },
    {
      id: 5,
      contactName: "Lisa Wang",
      phoneNumber: "+1 (555) 567-8901",
      dateTime: "2025-01-29T12:30:00Z",
      templateName: "Customer Survey",
      duration: 150,
      status: "completed",
      outcome: "not-interested",
      hasRecording: true,
      notes: "Not interested at this time"
    },
    {
      id: 6,
      contactName: "Robert Davis",
      phoneNumber: "+1 (555) 678-9012",
      dateTime: "2025-01-29T13:15:00Z",
      templateName: "Sales Introduction",
      duration: 0,
      status: "pending",
      outcome: null,
      hasRecording: false,
      notes: "Scheduled for later today"
    },
    {
      id: 7,
      contactName: "Jennifer Martinez",
      phoneNumber: "+1 (555) 789-0123",
      dateTime: "2025-01-29T14:00:00Z",
      templateName: "Product Demo",
      duration: 280,
      status: "in-progress",
      outcome: null,
      hasRecording: false,
      notes: "Currently in progress"
    },
    {
      id: 8,
      contactName: "James Wilson",
      phoneNumber: "+1 (555) 890-1234",
      dateTime: "2025-01-28T16:30:00Z",
      templateName: "Lead Qualification",
      duration: 195,
      status: "completed",
      outcome: "voicemail",
      hasRecording: true,
      notes: "Left detailed voicemail"
    },
    {
      id: 9,
      contactName: "Amanda Brown",
      phoneNumber: "+1 (555) 901-2345",
      dateTime: "2025-01-28T15:45:00Z",
      templateName: "Follow-up Call",
      duration: 0,
      status: "failed",
      outcome: "wrong-number",
      hasRecording: false,
      notes: "Wrong number, need to update contact"
    },
    {
      id: 10,
      contactName: "Christopher Lee",
      phoneNumber: "+1 (555) 012-3456",
      dateTime: "2025-01-28T14:20:00Z",
      templateName: "Customer Survey",
      duration: 225,
      status: "completed",
      outcome: "interested",
      hasRecording: true,
      notes: "Very satisfied with service"
    }
  ];

  // Mock statistics
  const mockStats = {
    totalCalls: 2847,
    totalCallsChange: 12,
    completedCalls: 2156,
    completedCallsChange: 8,
    successRate: 76,
    successRateChange: 3,
    avgDuration: "3:24",
    avgDurationChange: -2
  };

  // Filter and sort data
  const getFilteredAndSortedData = () => {
    let filteredData = [...mockCallHistory];

    // Apply filters
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredData = filteredData.filter(call =>
        call.contactName.toLowerCase().includes(searchLower) ||
        call.phoneNumber.includes(searchLower) ||
        call.notes.toLowerCase().includes(searchLower)
      );
    }

    if (filters.status) {
      filteredData = filteredData.filter(call => call.status === filters.status);
    }

    if (filters.template) {
      filteredData = filteredData.filter(call => 
        call.templateName.toLowerCase().includes(filters.template.toLowerCase())
      );
    }

    if (filters.outcome) {
      filteredData = filteredData.filter(call => call.outcome === filters.outcome);
    }

    if (filters.dateFrom) {
      filteredData = filteredData.filter(call => 
        new Date(call.dateTime) >= new Date(filters.dateFrom)
      );
    }

    if (filters.dateTo) {
      filteredData = filteredData.filter(call => 
        new Date(call.dateTime) <= new Date(filters.dateTo + 'T23:59:59')
      );
    }

    // Apply sorting
    filteredData.sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      if (sortConfig.key === 'dateTime') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      } else if (sortConfig.key === 'contact') {
        aValue = a.contactName;
        bValue = b.contactName;
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return filteredData;
  };

  let filteredData = getFilteredAndSortedData();
  const totalRecords = filteredData.length;
  const totalPages = Math.ceil(totalRecords / pageSize);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleSelectCall = (callId) => {
    setSelectedCalls(prev => 
      prev.includes(callId) 
        ? prev.filter(id => id !== callId)
        : [...prev, callId]
    );
  };

  const handleSelectAll = () => {
    if (selectedCalls.length === paginatedData.length) {
      setSelectedCalls([]);
    } else {
      setSelectedCalls(paginatedData.map(call => call.id));
    }
  };

  const handlePlayRecording = (callData) => {
    setAudioModalData(callData);
    setIsAudioModalOpen(true);
  };

  const handleBulkAction = (action) => {
    console.log(`Bulk action: ${action} for calls:`, selectedCalls);
    // Implement bulk actions here
  };

  const handleExportCSV = () => {
    console.log('Exporting CSV with filters:', filters);
    // Implement CSV export here
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    setSelectedCalls([]);
  };

  const handlePageSizeChange = (newPageSize) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
    setSelectedCalls([]);
  };

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
    setSelectedCalls([]);
  }, [filters]);


  

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar />
      
      <main className="lg:ml-64">
        <div className="p-6">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Call History</h1>
            <p className="text-muted-foreground">
              Track and analyze all your calling activities with detailed insights and reporting.
            </p>
          </div>

          {/* Statistics */}
          <CallHistoryStats stats={mockStats} />

          {/* Filters */}
          <CallHistoryFilters
            onFiltersChange={handleFiltersChange}
            onExportCSV={handleExportCSV}
            totalRecords={totalRecords}
          />

          {/* Call History Table */}
          <CallHistoryTable
            callHistory={paginatedData}
            onPlayRecording={handlePlayRecording}
            onBulkAction={handleBulkAction}
            selectedCalls={selectedCalls}
            onSelectCall={handleSelectCall}
            onSelectAll={handleSelectAll}
            sortConfig={sortConfig}
            onSort={handleSort}
          />

          {/* Pagination */}
          {totalRecords > 0 && (
            <div className="mt-6">
              <CallHistoryPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalRecords={totalRecords}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
              />
            </div>
          )}
        </div>
      </main>

      {/* Audio Player Modal */}
      <AudioPlayerModal
        isOpen={isAudioModalOpen}
        onClose={() => setIsAudioModalOpen(false)}
        callData={audioModalData}
      />

      <FloatingCTA />
    </div>
  );
};

export default CallHistory;