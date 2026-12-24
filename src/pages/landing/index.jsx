import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShieldCheck,
  FileText,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Users,
  Sparkles,
  Bot,
  UserCheck,
  PhoneCall,
  AudioLines,
  Lock,
  Gauge,
} from 'lucide-react';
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

const WORKFLOW_STEPS = [
  {
    title: 'Create & version an AI Agent',
    detail: 'Configure prompt, greeting, language, and Google or Sarvam voice.',
    badge: 'Agent v1',
    icon: Bot,
    preview: {
      heading: 'Lead Qualifier Agent',
      sub: 'en-IN • Google WaveNet • v1',
      rows: [
        { label: 'Greeting', value: 'Hi! Calling to follow up on your inquiry.' },
        { label: 'Objective', value: 'Confirm interest & book a demo' },
      ],
      status: 'Ready to dial',
    },
  },
  {
    title: 'Add a Contact with E.164 phone',
    detail: 'Store verified contact details and explicit consent status.',
    badge: 'Contact',
    icon: Users,
    preview: {
      heading: 'Riya Sharma',
      sub: '+91 98765 43210 • E.164 Valid',
      rows: [
        { label: 'Company', value: 'Acme Retail Pvt. Ltd.' },
        { label: 'Use Case', value: 'Demo follow-up' },
      ],
      status: 'Profile verified',
    },
  },
  {
    title: 'Review consent & opt-out status',
    detail: 'TeleAI blocks any call unless consent is granted and opt-out is false.',
    badge: 'Consent Check',
    icon: UserCheck,
    preview: {
      heading: 'Pre-Call Compliance Gate',
      sub: 'Automatic opt-out & consent enforcement',
      rows: [
        { label: 'Consent Status', value: 'Granted' },
        { label: 'Opt-Out List', value: 'Clear (Not opted out)' },
      ],
      status: 'Permitted to call',
    },
  },
  {
    title: 'Initiate a permitted test or outbound call',
    detail: 'One-click idempotent dialing with max duration limits.',
    badge: 'Live Call',
    icon: PhoneCall,
    preview: {
      heading: 'Outbound Call Active',
      sub: 'Duplicate guard enabled • Max 600s',
      rows: [
        { label: 'Voice Engine', value: 'ConversationEngine + TTS' },
        { label: 'Call Mode', value: 'Single Permitted Test Call' },
      ],
      status: 'In Progress',
      waveform: true,
    },
  },
  {
    title: 'Review outcome & ordered transcript',
    detail: 'Inspect call duration, status, and turn-by-turn transcript.',
    badge: 'Transcript',
    icon: FileText,
    preview: {
      heading: 'Call Completed • 42s',
      sub: 'Outcome: Qualified for Demo',
      rows: [
        { label: 'Assistant', value: 'Would Tuesday at 3 PM work for a quick demo?' },
        { label: 'Contact', value: 'Yes, Tuesday afternoon works well.' },
      ],
      status: 'Saved to tenant history',
    },
  },
];

const COMPLIANCE_CARDS = [
  {
    number: '01',
    icon: Lock,
    title: 'Centralized Identity & Strict Tenant Isolation',
    description:
      'Protected by Secureflow by Solutioneers (OIDC PKCE + RS256 JWKS). Every agent, contact, call session, and transcript is strictly scoped to your organization and owner—no cross-tenant leakage.',
    highlight: 'RS256 • JWKS • Zero Local Passwords',
    accentBg: 'bg-[#061c1a] text-white',
    pillBg: 'bg-[#5ce1e6] text-[#061c1a]',
  },
  {
    number: '02',
    icon: ShieldCheck,
    title: 'Explicit Consent & Opt-Out Enforcement',
    description:
      'Every outbound call passes a server-side consent gate before dialing. Contacts with pending/revoked consent or opted-out phone numbers are automatically rejected.',
    highlight: 'Pre-Dial Gate • Opt-Out Blocking',
    accentBg: 'bg-[#0b6e6c] text-white',
    pillBg: 'bg-white text-[#061c1a]',
  },
  {
    number: '03',
    icon: AudioLines,
    title: 'Vendor-Independent Speech & Secure Media',
    description:
      'Run Google Cloud TTS by default or select Sarvam AI Bulbul v4 Flash per agent for Indian English, Hindi, and Hinglish. Temporary playback audio uses short-lived signed URLs and auto-purges.',
    highlight: 'Google Default • Sarvam Optional • Signed Audio',
    accentBg: 'bg-[#124e4c] text-white',
    pillBg: 'bg-[#5ce1e6] text-[#061c1a]',
  },
  {
    number: '04',
    icon: Gauge,
    title: 'Transcripts, Duration Limits & Cost Ceilings',
    description:
      'Ordered per-session transcripts are persisted with ownership checks while audio recordings remain disabled by default. Atomic concurrency limits, max call durations, and monthly cost ceilings protect your budget.',
    highlight: 'Concurrency Guards • Cost Ceilings • 600s Max',
    accentBg: 'bg-[#559e9d] text-white',
    pillBg: 'bg-[#061c1a] text-[#5ce1e6]',
  },
];

const LandingPage = () => {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % WORKFLOW_STEPS.length);
    }, 3400);
    return () => clearInterval(timer);
  }, []);

  const currentStep = WORKFLOW_STEPS[activeStep];
  const PreviewIcon = currentStep.icon;

  return (
    <>
      <Helmet>
        <title>TeleAI — AI Voice Agent SaaS for Outbound Calls</title>
        <meta
          name="description"
          content="Tenant-isolated AI voice-agent SaaS for outbound lead qualification, appointment reminders, and customer follow-ups."
        />
      </Helmet>

      <div className="min-h-screen bg-background text-foreground flex flex-col">
        {/* Top Navigation */}
        <header className="border-b border-border bg-card/90 backdrop-blur sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5 font-semibold text-lg">
              <img src="/logo.svg" alt="TeleAI" className="w-9 h-9 rounded-full" />
              <span>TeleAI</span>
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
              <a
                href="#compliance"
                className="hidden sm:inline-block text-sm text-muted-foreground hover:text-foreground px-3 py-2"
              >
                Security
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
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted text-primary text-xs font-medium mb-6">
                <ShieldCheck className="w-4 h-4" />
                <span>Tenant-Isolated AI Voice Infrastructure</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight">
                AI Voice Agents for Lead Qualification, Reminders &amp; Follow-ups
              </h1>
              <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
                Configure your voice agent, manage consented contacts, initiate permitted test or
                outbound calls, and inspect full turn-by-turn transcripts—secured by Secureflow by Solutioneers.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/login">
                  <Button variant="default" size="lg" className="gap-2">
                    <span>Sign In with Secureflow</span>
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
          <section id="use-cases" className="border-t border-border bg-card py-16">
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
                      className="bg-background border border-border rounded-xl p-6 shadow-sm"
                    >
                      <div className="w-10 h-10 rounded-lg bg-muted text-primary flex items-center justify-center mb-4">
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

          {/* Animated 5-Step Guided Workflow */}
          <section id="workflow" className="border-t border-border py-16 sm:py-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6">
                <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Simple 5-Step Guided Workflow</h2>
                <p className="text-muted-foreground mt-2">
                  Go from setup to your first verified test call in minutes.
                </p>

                <ol className="mt-6 space-y-2.5">
                  {WORKFLOW_STEPS.map((step, idx) => {
                    const isActive = idx === activeStep;
                    return (
                      <li key={step.title}>
                        <button
                          type="button"
                          onClick={() => setActiveStep(idx)}
                          className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border transition-all duration-300 ${
                            isActive
                              ? 'bg-card border-primary shadow-sm'
                              : 'bg-transparent border-transparent hover:bg-muted/60'
                          }`}
                        >
                          <span
                            className={`flex-shrink-0 w-7 h-7 rounded-full text-xs font-semibold flex items-center justify-center mt-0.5 transition-colors ${
                              isActive
                                ? 'bg-[#0b6e6c] text-white ring-4 ring-[#5ce1e6]/40'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className={`text-sm font-semibold ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {step.title}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {step.detail}
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Animated Step Preview Stage */}
              <div className="lg:col-span-6">
                <div className="relative rounded-2xl bg-[#061c1a] p-6 sm:p-8 shadow-xl border border-[#559e9d]/30 overflow-hidden min-h-[320px] flex flex-col justify-between">
                  {/* Subtle Cyan Glow */}
                  <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#5ce1e6]/15 blur-3xl" />

                  <div className="flex items-center justify-between relative z-10">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5ce1e6] text-[#061c1a] text-xs font-semibold">
                      Step {activeStep + 1} of 5 &bull; {currentStep.badge}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {WORKFLOW_STEPS.map((s, idx) => (
                        <button
                          key={s.badge}
                          type="button"
                          aria-label={`Show step ${idx + 1}`}
                          onClick={() => setActiveStep(idx)}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx === activeStep ? 'w-6 bg-[#5ce1e6]' : 'w-1.5 bg-white/25 hover:bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="relative z-10 my-6">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeStep}
                        initial={{ opacity: 0, y: 16, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -12, scale: 0.98 }}
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                        className="rounded-xl bg-white text-[#061c1a] p-5 shadow-lg space-y-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[#e3f2f2] text-[#0b6e6c] flex items-center justify-center flex-shrink-0">
                            <PreviewIcon className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-sm sm:text-base">{currentStep.preview.heading}</h3>
                            <p className="text-xs text-[#436564]">{currentStep.preview.sub}</p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {currentStep.preview.rows.map((row) => (
                            <div
                              key={row.label}
                              className="flex items-center justify-between gap-3 rounded-lg bg-[#f3fafa] border border-[#cbe3e2] px-3 py-2 text-xs"
                            >
                              <span className="font-medium text-[#436564]">{row.label}</span>
                              <span className="text-right font-medium text-[#061c1a] truncate">{row.value}</span>
                            </div>
                          ))}
                        </div>

                        {currentStep.preview.waveform && (
                          <div className="flex items-center justify-center gap-1.5 py-2">
                            {[12, 24, 18, 30, 14, 26, 20, 10, 22].map((h, i) => (
                              <motion.span
                                key={i}
                                animate={{ scaleY: [0.4, 1, 0.5] }}
                                transition={{
                                  repeat: Infinity,
                                  duration: 0.9,
                                  delay: i * 0.08,
                                  ease: 'easeInOut',
                                }}
                                style={{ height: `${h}px` }}
                                className="w-1.5 rounded-full bg-[#0b6e6c] origin-center"
                              />
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-2 text-xs font-semibold text-[#0b6e6c]">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{currentStep.preview.status}</span>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Animated Progress Bar */}
                  <div className="relative z-10 h-1 w-full bg-white/15 rounded-full overflow-hidden">
                    <motion.div
                      key={`bar-${activeStep}`}
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 3.4, ease: 'linear' }}
                      className="h-full bg-[#5ce1e6]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Separate Scroll-Stacking Compliance & Cost Controls Section */}
          <section id="compliance" className="border-t border-border bg-card py-16 sm:py-24">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted text-primary text-xs font-medium mb-4">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Built-In Compliance &amp; Cost Controls</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-bold text-foreground">
                  Safeguards Stacked Into Every Call
                </h2>
                <p className="text-muted-foreground mt-3 text-sm sm:text-base">
                  Scroll to inspect each layer of authentication, consent, media security, and budget protection.
                </p>
              </div>

              <div className="space-y-8 pb-12">
                {COMPLIANCE_CARDS.map((card, idx) => {
                  const CardIcon = card.icon;
                  return (
                    <motion.div
                      key={card.number}
                      initial={{ opacity: 0.85, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.4, ease: 'easeOut' }}
                      style={{ top: `${88 + idx * 24}px`, zIndex: 10 + idx }}
                      className={`sticky rounded-2xl p-6 sm:p-8 shadow-xl border border-white/15 transition-transform ${card.accentBg}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl font-bold opacity-50 font-mono">{card.number}</span>
                          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                            <CardIcon className="w-6 h-6" />
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${card.pillBg}`}>
                          {card.highlight}
                        </span>
                      </div>

                      <h3 className="mt-5 text-xl sm:text-2xl font-bold leading-snug">
                        {card.title}
                      </h3>
                      <p className="mt-3 text-sm sm:text-base opacity-90 leading-relaxed max-w-2xl">
                        {card.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-border py-6 px-4 sm:px-6 text-center text-xs text-muted-foreground flex flex-col sm:flex-row items-center justify-center gap-3">
          <span>TeleAI by Solutioneers Infotech Pvt. Ltd. &bull; Secured by Secureflow by Solutioneers</span>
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
