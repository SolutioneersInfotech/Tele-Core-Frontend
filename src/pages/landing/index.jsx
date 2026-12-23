import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Phone, ShieldCheck, FileText, ArrowRight, CheckCircle2, Calendar, Users, Sparkles } from 'lucide-react';
import Button from '../../components/ui/Button';

const USE_CASES = [
  {
    icon: Users,
    title: 'Outbound Lead Qualification',
    description:
      'Engage inbound leads within minutes, qualify budget and timeline, and capture structured intent in persistent transcripts.',
  },
  {
    icon: Calendar,
    title: 'Appointment Reminders',
    description:
      'Confirm upcoming consultations, demos, or service visits in Indian English, Hindi, or Hinglish with automatic reschedule handling.',
  },
  {
    icon: Sparkles,
    title: 'Customer Follow-ups',
    description:
      'Check in after onboarding or support tickets with consistent, polite voice agents and clear call outcomes.',
  },
];

const SAFEGUARDS = [
  'Centralized Solutioneers OIDC authentication with strict tenant isolation',
  'Explicit contact consent & opt-out enforcement before any outbound call',
  'Configurable Google Cloud (default) and Sarvam AI voice synthesis',
  'Per-session ordered transcripts, call-duration limits, and usage quotas',
];

const LandingPage = () => {
  return (
    <>
      <Helmet>
        <title>Tele-Core — AI Voice Agent SaaS for Outbound Calls</title>
        <meta
          name="description"
          content="Tenant-isolated AI voice-agent SaaS for outbound lead qualification, appointment reminders, and customer follow-ups."
        />
      </Helmet>

      <div className="min-h-screen bg-background text-foreground flex flex-col">
        {/* Top Navigation */}
        <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5 font-semibold text-lg">
              <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground">
                <Phone className="w-5 h-5" />
              </span>
              <span>Tele-Core</span>
            </Link>

            <nav className="flex items-center gap-3">
              <a
                href="#use-cases"
                className="hidden sm:inline-block text-sm text-muted-foreground hover:text-foreground px-3 py-2"
              >
                Use Cases
              </a>
              <a
                href="#workflow"
                className="hidden sm:inline-block text-sm text-muted-foreground hover:text-foreground px-3 py-2"
              >
                How It Works
              </a>
              <Link to="/login">
                <Button variant="default" size="sm">
                  Sign In
                </Button>
              </Link>
            </nav>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex-1">
          <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-6">
                <ShieldCheck className="w-4 h-4" />
                <span>Tenant-Isolated AI Voice Infrastructure</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight">
                AI Voice Agents for Lead Qualification, Reminders &amp; Follow-ups
              </h1>
              <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
                Configure your voice agent, manage consented contacts, initiate permitted test or
                outbound calls, and inspect full turn-by-turn transcripts—secured by Solutioneers
                Auth Service.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/login">
                  <Button variant="default" size="lg" className="gap-2">
                    <span>Sign In with Solutioneers ID</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <a href="#workflow">
                  <Button variant="outline" size="lg">
                    View Guided Workflow
                  </Button>
                </a>
              </div>
            </div>
          </section>

          {/* MVP Use Cases */}
          <section id="use-cases" className="border-t border-border bg-card/40 py-16">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <h2 className="text-2xl font-bold text-foreground">Built for Small Business Voice Workflows</h2>
              <p className="text-muted-foreground mt-2 max-w-2xl">
                Focused, reliable outbound voice automation without enterprise complexity.
              </p>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                {USE_CASES.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="bg-card border border-border rounded-xl p-6 shadow-sm"
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Guided Workflow & Safeguards */}
          <section id="workflow" className="border-t border-border py-16">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Simple 5-Step Guided Workflow</h2>
                <p className="text-muted-foreground mt-2">
                  Go from setup to your first verified test call in minutes.
                </p>
                <ol className="mt-6 space-y-4">
                  {[
                    'Create & version an AI Agent (prompt, greeting, language, Google/Sarvam voice)',
                    'Add a Contact with E.164 phone number and verified consent status',
                    'Review consent & opt-out status before dialing',
                    'Initiate a permitted test call or individual outbound call',
                    'Review the call outcome, duration, and ordered transcript',
                  ].map((step, idx) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center justify-center mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="text-sm text-foreground">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-foreground font-semibold">
                  <FileText className="w-5 h-5 text-primary" />
                  <span>Built-In Compliance &amp; Cost Controls</span>
                </div>
                <ul className="space-y-3">
                  {SAFEGUARDS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-border py-6 px-4 sm:px-6 text-center text-xs text-muted-foreground flex flex-col sm:flex-row items-center justify-center gap-3">
          <span>Tele-Core by Solutioneers Infotech Pvt. Ltd. &bull; Secured by Solutioneers Auth Service</span>
          <span className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-foreground underline">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-foreground underline">Terms of Service</Link>
          </span>
        </footer>
      </div>
    </>
  );
};

export default LandingPage;
