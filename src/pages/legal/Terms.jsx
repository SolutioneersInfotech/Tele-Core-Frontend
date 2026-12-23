import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';

const TermsPage = () => (
  <>
    <Helmet>
      <title>Terms of Service — Tele-Core</title>
    </Helmet>
    <div className="min-h-screen bg-background text-foreground py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link to="/" className="text-sm text-primary hover:underline">&larr; Back to Tele-Core</Link>
        <h1 className="text-3xl font-bold">Terms of Service</h1>
        <p className="text-sm text-muted-foreground">
          By using Tele-Core, you agree to comply with applicable telecommunications, consent, and do-not-call regulations.
        </p>
        <div className="space-y-4 text-sm text-foreground leading-relaxed">
          <p><strong>Permitted Use:</strong> Customers must obtain verifiable recipient consent before initiating outbound AI voice calls.</p>
          <p><strong>Quotas &amp; Limits:</strong> Tele-Core enforces per-tenant concurrency, call duration, and monthly usage ceilings.</p>
        </div>
      </div>
    </div>
  </>
);

export default TermsPage;
