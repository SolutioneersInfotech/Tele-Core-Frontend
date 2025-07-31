import React, { useEffect, useState } from 'react';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import FloatingCTA from '../../components/ui/FloatingCTA';
import MetricCard from './components/MetricCard';
import CallOutcomesChart from './components/CallOutcomesChart';
import CallVolumeChart from './components/CallVolumeChart';
import RecentActivityFeed from './components/RecentActivityFeed';
import AIInsightsPanel from './components/AIInsightsPanel';
import QuickActions from './components/QuickActions';

const Dashboard = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time for dashboard data
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const metricsData = [
    {
      title: 'Total Calls Made',
      value: '2,847',
      change: '+12.5%',
      changeType: 'increase',
      icon: 'Phone',
      color: 'primary'
    },
    {
      title: 'Calls Completed',
      value: '2,156',
      change: '+8.3%',
      changeType: 'increase',
      icon: 'PhoneCall',
      color: 'success'
    },
    {
      title: 'Success Rate',
      value: '75.7%',
      change: '+2.1%',
      changeType: 'increase',
      icon: 'Target',
      color: 'accent'
    },
    {
      title: 'Top Template',
      value: 'Product Demo',
      change: '89% success',
      changeType: 'increase',
      icon: 'FileText',
      color: 'warning'
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Sidebar />
        <main className="lg:ml-64 pt-16">
          <div className="p-6">
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading dashboard...</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <FloatingCTA />
      
      <main className="lg:ml-64">
        <div className="p-6 space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
              <p className="text-muted-foreground mt-1">
                Welcome back! Here's your campaign overview for today.
              </p>
            </div>
            <div className="text-sm text-muted-foreground">
              Last updated: {new Date().toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          </div>

          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metricsData.map((metric, index) => (
              <MetricCard
                key={index}
                title={metric.title}
                value={metric.value}
                change={metric.change}
                changeType={metric.changeType}
                icon={metric.icon}
                color={metric.color}
              />
            ))}
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CallOutcomesChart />
            <CallVolumeChart />
          </div>

          {/* Activity and Insights Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentActivityFeed />
            <AIInsightsPanel />
          </div>

          {/* Quick Actions */}
          <QuickActions />

          {/* Campaign Status Banner */}
          <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-primary-foreground rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">System Status: All Systems Operational</h3>
                  <p className="text-sm text-muted-foreground">
                    AI calling engine is running smoothly. Ready to process new campaigns.
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-success">99.9% Uptime</div>
                <div className="text-xs text-muted-foreground">Last 30 days</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;