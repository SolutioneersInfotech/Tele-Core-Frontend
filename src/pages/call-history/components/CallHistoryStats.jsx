import React from 'react';
import Icon from '../../../components/AppIcon';

const CallHistoryStats = ({ stats }) => {
  const statCards = [
    {
      id: 'total',
      title: 'Total Calls',
      value: stats.totalCalls,
      icon: 'Phone',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      change: stats.totalCallsChange,
      changeType: stats.totalCallsChange >= 0 ? 'positive' : 'negative'
    },
    {
      id: 'completed',
      title: 'Completed',
      value: stats.completedCalls,
      icon: 'CheckCircle',
      color: 'text-success',
      bgColor: 'bg-success/10',
      change: stats.completedCallsChange,
      changeType: stats.completedCallsChange >= 0 ? 'positive' : 'negative'
    },
    {
      id: 'success-rate',
      title: 'Success Rate',
      value: `${stats.successRate}%`,
      icon: 'TrendingUp',
      color: 'text-success',
      bgColor: 'bg-success/10',
      change: stats.successRateChange,
      changeType: stats.successRateChange >= 0 ? 'positive' : 'negative'
    },
    {
      id: 'avg-duration',
      title: 'Avg Duration',
      value: stats.avgDuration,
      icon: 'Clock',
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      change: stats.avgDurationChange,
      changeType: stats.avgDurationChange >= 0 ? 'positive' : 'negative'
    }
  ];

  const formatChange = (change, changeType) => {
    if (change === 0) return null;
    
    const isPositive = changeType === 'positive';
    const icon = isPositive ? 'TrendingUp' : 'TrendingDown';
    const colorClass = isPositive ? 'text-success' : 'text-destructive';
    const bgClass = isPositive ? 'bg-success/10' : 'bg-destructive/10';
    
    return (
      <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${colorClass} ${bgClass}`}>
        <Icon name={icon} size={12} className="mr-1" />
        {Math.abs(change)}%
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {statCards.map((stat) => (
        <div key={stat.id} className="bg-card border border-border rounded-lg p-6 hover:shadow-card transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className={`flex items-center justify-center w-12 h-12 rounded-lg ${stat.bgColor}`}>
              <Icon name={stat.icon} size={24} className={stat.color} />
            </div>
            {formatChange(stat.change, stat.changeType)}
          </div>
          
          <div className="space-y-1">
            <p className="text-2xl font-bold text-foreground">{stat.value.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">{stat.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CallHistoryStats;