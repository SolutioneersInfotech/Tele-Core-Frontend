import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';

const PrivacyPage = () => (
  <>
    <Helmet>
      <title>Privacy Policy — TeleAI</title>
    </Helmet>
    <div className="min-h-screen bg-background text-foreground py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link to="/" className="text-sm text-primary hover:underline">&larr; Back to TeleAI</Link>
        <h1 className="text-3xl font-bold">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground">
          TeleAI processes voice session metadata, contact consent records, and conversation transcripts strictly within your isolated tenant boundary.
        </p>
        <div className="space-y-4 text-sm text-foreground leading-relaxed">
          <p><strong>Authentication:</strong> User identities are managed centrally by Secureflow by Solutioneers. TeleAI does not store user passwords.</p>
          <p><strong>Consent &amp; Opt-Out:</strong> Outbound calls require explicit contact consent and honor opt-out status prior to dialing.</p>
          <p><strong>Call Recordings:</strong> Audio call recordings are disabled by default. Temporary TTS audio files are signed, private, and automatically purged.</p>
        </div>
      </div>
    </div>
  </>
);

export default PrivacyPage;
