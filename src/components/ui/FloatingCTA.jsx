import React, { useState } from 'react';

import Icon from '../AppIcon';
import Button from './Button';

const FloatingCTA = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleStartCampaign = () => {
    setIsModalOpen(true);
    // Navigate to campaign modal or trigger modal state
    window.location.href = '/start-call-campaign';
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleStartCampaign();
    }
  };

  return (
    <>
      {/* Floating CTA Button */}
      <div className="fixed bottom-6 right-6 z-150">
        <Button
          onClick={handleStartCampaign}
          onKeyDown={handleKeyDown}
          variant="default"
          size="lg"
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-floating hover:shadow-xl transition-all duration-300 transform hover:scale-105 focus:scale-105 rounded-full px-6 py-4 font-semibold"
          iconName="Phone"
          iconPosition="left"
          iconSize={20}
        >
          <span className="hidden sm:inline">Start Campaign</span>
          <span className="sm:hidden">Call</span>
        </Button>
      </div>

      {/* Mobile Bottom Center CTA - Visible on small screens */}
      <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-150 sm:hidden">
        <Button
          onClick={handleStartCampaign}
          variant="default"
          size="xl"
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-floating rounded-full px-8 py-4 font-semibold min-w-[200px]"
          iconName="Phone"
          iconPosition="left"
          iconSize={24}
        >
          Start Campaign
        </Button>
      </div>

      {/* Pulse Animation Ring */}
      <div className="fixed bottom-6 right-6 z-140 pointer-events-none hidden sm:block">
        <div className="absolute inset-0 bg-primary rounded-full animate-ping opacity-20"></div>
        <div className="absolute inset-2 bg-primary rounded-full animate-ping opacity-30 animation-delay-75"></div>
      </div>

      {/* Quick Action Tooltip */}
      <div className="fixed bottom-20 right-6 z-140 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 hidden lg:block">
        <div className="bg-popover text-popover-foreground px-3 py-2 rounded-md shadow-modal text-sm whitespace-nowrap">
          <div className="flex items-center space-x-2">
            <Icon name="Zap" size={14} />
            <span>Quick start new campaign</span>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Ctrl + K for shortcuts
          </div>
        </div>
      </div>

      {/* Campaign Status Indicator */}
      <div className="fixed bottom-24 right-6 z-140 hidden lg:block">
        <div className="bg-card border border-border rounded-lg shadow-card px-3 py-2">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span className="text-xs font-medium text-muted-foreground">
              Ready to call
            </span>
          </div>
          <div className="text-xs text-muted-foreground mt-1 font-mono">
            2,847 contacts loaded
          </div>
        </div>
      </div>

      {/* Accessibility Focus Ring */}
      <style jsx>{`
        .floating-cta:focus-visible {
          outline: 2px solid var(--color-ring);
          outline-offset: 2px;
        }
        
        @keyframes pulse-ring {
          0% {
            transform: scale(1);
            opacity: 0.3;
          }
          100% {
            transform: scale(1.5);
            opacity: 0;
          }
        }
        
        .animation-delay-75 {
          animation-delay: 75ms;
        }
        
        @media (max-width: 640px) {
          .floating-cta-desktop {
            display: none;
          }
        }
        
        @media (min-width: 641px) {
          .floating-cta-mobile {
            display: none;
          }
        }
      `}</style>
    </>
  );
};

export default FloatingCTA;