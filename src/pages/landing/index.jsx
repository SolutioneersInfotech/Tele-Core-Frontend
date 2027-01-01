import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import {
  ArrowRight,
  Bot,
  Calendar,
  CheckCircle2,
  Code2,
  Globe2,
  Lock,
  Pause,
  PhoneCall,
  PhoneIncoming,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  Workflow,
  ChevronDown,
} from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import Button from '../../components/ui/Button';
import { getSession } from '../../lib/auth';
import { SOLUTIONS } from '../../data/solutionsData';

const DEMO_SCENARIOS = SOLUTIONS.slice(0, 4).map((s) => ({
  id: s.slug,
  label: s.name,
  turns: s.sampleCall,
  extracted: s.extracted,
}));

const CAPABILITIES = [
  { icon: PhoneIncoming, title: 'Inbound & Outbound AI Calling', desc: 'Automate outbound lead qualification and 24/7 inbound reception with DTMF/speech IVR and human supervisor transfer.' },
  { icon: Globe2, title: 'Multilingual Conversations', desc: 'Speak naturally in Indian English (en-IN), Hindi, and Hinglish using Google Cloud (WaveNet/Neural2/Chirp 3 HD) or Sarvam AI.' },
  { icon: Sparkles, title: 'Call Intelligence & Extraction', desc: 'Persist structured summaries, sentiment, objections, callbacks, and custom per-agent extraction schemas after every call.' },
  { icon: Workflow, title: 'Automated Follow-ups', desc: 'Trigger event-driven workflows with conditions, delays, human approval gates, and channel-specific consent enforcement.' },
  { icon: Lock, title: 'Security, Consent & Privacy', desc: 'Tenant-isolated MongoDB persistence, AES-256-GCM encrypted credentials, explicit opt-out enforcement, RBAC, and audit logs.' },
  { icon: Code2, title: 'Developer API & Webhooks', desc: 'Versioned /api/v1 OpenAPI 3.1 contract, scoped SHA-256 API keys, and SSRF-protected HMAC-SHA256 signed webhooks.' },
];

const DRAFT_PLANS = [
  {
    name: 'Free / Sandbox',
    badge: 'Draft Beta',
    summary: 'Explore agents, browser simulation, dry-run campaigns, and API contracts with zero carrier charges.',
    highlights: ['Browser voice simulator & inbound simulator', 'Dry-run campaigns & workflow testing', 'BYOK telephony & AI keys supported'],
  },
  {
    name: 'Starter & Professional',
    badge: 'Beta Pricing TBD',
    summary: 'For growing teams running permitted outbound campaigns, inbound IVR lines, CRM sync, and call intelligence.',
    highlights: ['Multi-provider telephony (Twilio, Plivo, Exotel)', 'HubSpot, Zoho CRM, Google Sheets & REST sync', '8-role RBAC & governance audit logs'],
  },
  {
    name: 'Business & Enterprise',
    badge: 'Contact Sales',
    summary: 'Custom concurrency ceilings, private S3/R2 encrypted recordings, dedicated onboarding, and managed allowances.',
    highlights: ['Private R2/S3 AES-256-GCM call recordings', 'Dedicated quota & spending ceilings', 'BYOK or Platform-Managed billing models'],
  },
];

const FAQS = [
  {
    q: 'Are the demos on this page live phone calls?',
    a: 'No. The interactive demo on this page and the in-app browser/inbound simulators are deterministic simulations that never place live PSTN calls or incur carrier charges.',
  },
  {
    q: 'How do platform fees differ from telephony and AI provider charges?',
    a: 'TeleAI supports two models: Customer-Managed (BYOK), where you connect your own Twilio/Plivo/Exotel and AI credentials and pay providers directly while TeleAI charges only the platform subscription; and Platform-Managed, where TeleAI manages provider usage with explicit allowances and spending ceilings.',
  },
  {
    q: 'How does TeleAI enforce calling consent and opt-outs?',
    a: 'Every outbound dial verifies explicit contact consent and checks the tenant suppression list immediately before dialing. Explicit opt-outs suppress future calls immediately, and voice consent never authorizes WhatsApp or email follow-ups.',
  },
  {
    q: 'Can external CRMs or internal apps integrate with TeleAI?',
    a: 'Yes. TeleAI exposes a versioned /api/v1 REST API documented via OpenAPI 3.1, supports OAuth M2M and scoped tenant API keys, and delivers HMAC-SHA256 signed outbound webhooks.',
  },
];

const LandingPage = () => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(() => Boolean(getSession({ allowExpiredWithRefresh: true })?.accessToken));
  React.useEffect(() => {
    const update = () => setIsAuthenticated(Boolean(getSession({ allowExpiredWithRefresh: true })?.accessToken));
    window.addEventListener('telecore:session-change', update);
    window.addEventListener('pageshow', update);
    return () => {
      window.removeEventListener('telecore:session-change', update);
      window.removeEventListener('pageshow', update);
    };
  }, []);

  // Interactive simulated call state
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [visibleTurns, setVisibleTurns] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const timerRef = useRef(null);

  const scenario = DEMO_SCENARIOS[scenarioIdx];

  const cancelSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch { /* noop */ }
    }
  };

  useEffect(() => () => cancelSpeech(), []);

  useEffect(() => {
    if (!playing) {
      cancelSpeech();
      return undefined;
    }
    if (visibleTurns >= scenario.turns.length) {
      setPlaying(false);
      return undefined;
    }
    let cancelled = false;
    const advance = () => {
      if (!cancelled) setVisibleTurns((v) => v + 1);
    };

    if (audioOn && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        cancelSpeech();
        const utter = new SpeechSynthesisUtterance(scenario.turns[visibleTurns - 1].text);
        utter.lang = 'en-IN';
        utter.onend = () => {
          timerRef.current = setTimeout(advance, 500);
        };
        utter.onerror = () => {
          timerRef.current = setTimeout(advance, 1200);
        };
        window.speechSynthesis.speak(utter);
      } catch {
        timerRef.current = setTimeout(advance, 1800);
      }
    } else {
      timerRef.current = setTimeout(advance, 1800);
    }
    return () => {
      cancelled = true;
      clearTimeout(timerRef.current);
      cancelSpeech();
    };
  }, [playing, visibleTurns, scenario, audioOn]);

  const handleSelectScenario = (idx) => {
    clearTimeout(timerRef.current);
    cancelSpeech();
    setScenarioIdx(idx);
    setVisibleTurns(1);
    setPlaying(false);
  };

  const handlePlayToggle = () => {
    if (visibleTurns >= scenario.turns.length) {
      setVisibleTurns(1);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  const handleResetDemo = () => {
    clearTimeout(timerRef.current);
    cancelSpeech();
    setPlaying(false);
    setVisibleTurns(1);
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'TeleAI',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: 'https://teleai.solutioneers.in',
    description:
      'Independent, multi-tenant AI voice communication SaaS for inbound & outbound calling, IVR, lead qualification, call intelligence, and workflow automation.',
  };

  return (
    <PublicLayout>
      <Helmet>
        <title>TeleAI — AI Voice Agent Platform for Inbound &amp; Outbound Business Calling</title>
        <meta
          name="description"
          content="Deploy tenant-isolated AI voice agents for outbound lead qualification, appointment reminders, inbound IVR, call intelligence, and CRM automation."
        />
        <link rel="canonical" href="https://teleai.solutioneers.in/" />
        <meta property="og:title" content="TeleAI — AI Voice Agent Platform for Business Calling" />
        <meta
          property="og:description"
          content="Automate inbound and outbound voice calls with consent enforcement, multilingual speech, structured extraction, and CRM sync."
        />
        <meta property="og:url" content="https://teleai.solutioneers.in/" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-22 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              <ShieldCheck size={14} /> Consent-First, Tenant-Isolated AI Voice SaaS
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight">
              AI Voice Agents for Lead Qualification, Reminders &amp; Real Business Calling
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Automate outbound lead qualification, appointment reminders, customer follow-ups, and 24/7 inbound IVR with human handoff—complete with ordered transcripts, structured call intelligence, and CRM sync.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to={isAuthenticated ? '/dashboard' : '/login'}>
                <Button size="lg">
                  {isAuthenticated ? 'Open Dashboard' : 'Get Started'} <ArrowRight size={16} className="ml-1.5" />
                </Button>
              </Link>
              <a href="#demo">
                <Button size="lg" variant="outline">
                  Try Interactive Demo
                </Button>
              </a>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground pt-2">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-primary" /> Twilio, Plivo &amp; Exotel</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-primary" /> English, Hindi &amp; Hinglish</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-primary" /> BYOK or Managed Usage</span>
            </div>
          </div>

          {/* Product Preview Card */}
          <div className="lg:col-span-5">
            <div className="bg-card border border-border rounded-2xl shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <div className="text-xs font-semibold text-primary uppercase">Illustrative Product Preview</div>
                  <div className="font-semibold text-foreground text-sm">Campaign &amp; Call Intelligence Console</div>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium">Dry-Run Safe</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-lg bg-muted/60 p-2.5">
                  <div className="text-xs text-muted-foreground">Calling Window</div>
                  <div className="font-bold text-sm text-foreground mt-0.5">IST 09–19</div>
                </div>
                <div className="rounded-lg bg-muted/60 p-2.5">
                  <div className="text-xs text-muted-foreground">Consent Gate</div>
                  <div className="font-bold text-sm text-emerald-700 mt-0.5">Enforced</div>
                </div>
                <div className="rounded-lg bg-muted/60 p-2.5">
                  <div className="text-xs text-muted-foreground">Concurrency</div>
                  <div className="font-bold text-sm text-foreground mt-0.5">Bounded</div>
                </div>
              </div>
              <div className="rounded-lg border border-border p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">Post-Call Extraction</span>
                  <span className="text-primary font-medium">Qualified</span>
                </div>
                <p className="text-muted-foreground">
                  Structured summary, sentiment, callback schedule, and CRM sync ready immediately after call completion.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Simulated AI Call Demo */}
      <section id="demo" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">Interactive Simulation</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Experience an AI Voice Conversation</h2>
            <p className="text-sm text-muted-foreground">
              Simulated transcript playback using browser speech synthesis when audio is enabled. No real phone calls are placed.
            </p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-medium">
            Simulated Demo • Zero Live Carrier Calls
          </span>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-muted-foreground uppercase">Select Scenario</div>
              <div className="flex flex-col gap-2">
                {DEMO_SCENARIOS.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectScenario(idx)}
                    className={`text-left px-3.5 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                      idx === scenarioIdx
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background border-border text-foreground hover:bg-muted'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button size="sm" onClick={handlePlayToggle}>
                {playing ? <Pause size={14} className="mr-1.5" /> : <Play size={14} className="mr-1.5" />}
                {playing ? 'Pause' : visibleTurns >= scenario.turns.length ? 'Replay' : 'Play Call'}
              </Button>
              <Button size="sm" variant="outline" onClick={handleResetDemo}>
                <RotateCcw size={14} className="mr-1" /> Reset
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAudioOn((a) => !a)}
                aria-label={audioOn ? 'Mute demo audio' : 'Enable browser voice audio'}
              >
                {audioOn ? <Volume2 size={14} className="mr-1" /> : <VolumeX size={14} className="mr-1" />}
                {audioOn ? 'Audio On' : 'Audio Off'}
              </Button>
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
            <div className="space-y-2.5 min-h-[240px]">
              {scenario.turns.slice(0, visibleTurns).map((t, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-xl text-sm ${
                    t.speaker === 'AI Agent'
                      ? 'bg-primary/10 border border-primary/20 text-foreground'
                      : 'bg-muted text-foreground ml-6'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-muted-foreground mb-0.5 flex items-center gap-1.5">
                    {t.speaker === 'AI Agent' ? <Bot size={12} className="text-primary" /> : <PhoneCall size={12} />}
                    {t.speaker}
                  </div>
                  <div>{t.text}</div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-medium text-muted-foreground">Live Structured Extraction:</div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(scenario.extracted).map(([k, v]) => (
                  <span key={k} className="text-xs px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <strong>{k}:</strong> {v}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="product" className="bg-muted/30 border-y border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">Platform Capabilities</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Everything Required for Production Voice Operations</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CAPABILITIES.map((c) => {
              const IconComp = c.icon;
              return (
                <div key={c.title} className="bg-card border border-border rounded-xl p-5 space-y-2.5">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <IconComp size={18} />
                  </div>
                  <h3 className="font-semibold text-foreground">{c.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{c.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Industry Solutions Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">Use Cases</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Dedicated Solutions Across 8 Industries</h2>
          </div>
          <Link to="/solutions" className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1">
            Explore all solutions <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SOLUTIONS.map((s) => (
            <Link
              key={s.slug}
              to={`/solutions/${s.slug}`}
              className="bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition-colors flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <h3 className="font-semibold text-foreground text-sm">{s.name}</h3>
                <p className="text-xs text-muted-foreground">{s.tagline}</p>
              </div>
              <span className="text-xs text-primary font-medium inline-flex items-center gap-1">
                Learn more <ArrowRight size={12} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Integrations & Developer API */}
      <section id="integrations" className="bg-muted/30 border-y border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">CRM &amp; Communication Ecosystem</span>
            <h2 className="text-2xl font-bold text-foreground">Connect Your Stack Without Lock-In</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Synchronize contacts, call summaries, dispositions, and opt-out states with HubSpot, Zoho CRM, Google Sheets, or any custom HTTPS REST API. Trigger consent-verified Email or WhatsApp follow-ups via visual workflow automations.
            </p>
            <div className="flex flex-wrap gap-2">
              {['HubSpot CRM', 'Zoho CRM', 'Google Sheets', 'Generic REST', 'Email SMTP', 'WhatsApp Cloud', 'Webhooks'].map((name) => (
                <span key={name} className="px-3 py-1 rounded-lg bg-card border border-border text-xs font-medium text-foreground">
                  {name}
                </span>
              ))}
            </div>
          </div>

          <div id="developer-api" className="bg-card border border-border rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Code2 size={16} className="text-primary" /> Versioned Developer API (/api/v1)
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">OpenAPI 3.1</span>
            </div>
            <pre className="text-xs bg-muted/70 p-3.5 rounded-lg overflow-x-auto text-foreground">
{`curl -X POST https://telecore.solutioneers.in/api/v1/sessions \\
  -H "Authorization: Bearer <API_KEY_OR_M2M_TOKEN>" \\
  -H "Idempotency-Key: req-001" \\
  -H "Content-Type: application/json" \\
  -d '{"language":"en-IN","consentGranted":true}'`}
            </pre>
            <p className="text-xs text-muted-foreground">
              Supports Secureflow OIDC user sessions, OAuth M2M clients, and scoped tenant API keys with HMAC-SHA256 signed webhooks.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="max-w-3xl space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">Transparent Architecture</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Platform Plans &amp; BYOK Flexibility</h2>
          <p className="text-sm text-muted-foreground">
            TeleAI separates platform subscription fees from telephony and AI provider charges. Bring your own Twilio/Plivo/Exotel credentials (BYOK) or choose managed allowances once commercial billing opens.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {DRAFT_PLANS.map((plan) => (
            <div key={plan.name} className="bg-card border border-border rounded-xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-lg text-foreground">{plan.name}</h3>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{plan.badge}</span>
                </div>
                <p className="text-sm text-muted-foreground">{plan.summary}</p>
                <ul className="space-y-2 text-xs text-foreground pt-2">
                  {plan.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-primary shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link to={isAuthenticated ? '/billing' : '/login'}>
                <Button variant="outline" className="w-full" size="sm">
                  {plan.badge === 'Contact Sales' ? 'Contact Sales / Request Access' : isAuthenticated ? 'Manage Plan' : 'Start in Beta'}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <h2 className="text-2xl font-bold text-foreground text-center">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div key={item.q} className="bg-card border border-border rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-medium text-sm text-foreground"
              >
                <span>{item.q}</span>
                <ChevronDown size={16} className={`shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
};

export default LandingPage;
