import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { ArrowRight, CheckCircle2, PhoneCall, Sparkles } from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import Button from '../../components/ui/Button';
import { SOLUTIONS, SOLUTION_BY_SLUG } from '../../data/solutionsData';
import { getSession } from '../../lib/auth';

const SolutionsPage = () => {
  const { slug } = useParams();
  const solution = slug ? SOLUTION_BY_SLUG[slug] : null;
  const isAuthenticated = useMemo(() => {
    const sess = getSession();
    return Boolean(sess && sess.accessToken && (!sess.expiresAt || sess.expiresAt > Date.now()));
  }, []);

  if (slug && !solution) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="text-2xl font-bold text-foreground">Solution Not Found</h1>
          <p className="text-sm text-muted-foreground">Explore our supported AI voice workflows below.</p>
          <Link to="/solutions"><Button>Browse All Solutions</Button></Link>
        </div>
      </PublicLayout>
    );
  }

  if (!solution) {
    return (
      <PublicLayout>
        <Helmet>
          <title>AI Voice Agent Solutions by Industry — TeleAI</title>
          <meta name="description" content="Explore TeleAI voice automation for real estate, education, customer support, appointment scheduling, sales qualification, recruitment, e-commerce, and service businesses." />
          <link rel="canonical" href="https://teleai.solutioneers.in/solutions" />
        </Helmet>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-primary/10 text-primary">
              <Sparkles size={14} /> Industry Solutions
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
              Purpose-Built AI Voice Workflows for Modern Businesses
            </h1>
            <p className="text-muted-foreground">
              Every workflow runs on TeleAI&apos;s tenant-isolated voice engine with explicit consent checks, structured extraction, and CRM sync.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {SOLUTIONS.map((s) => (
              <Link
                key={s.slug}
                to={`/solutions/${s.slug}`}
                className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 transition-colors flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <h2 className="font-semibold text-foreground">{s.name}</h2>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.tagline}</p>
                </div>
                <div className="text-xs font-medium text-primary inline-flex items-center gap-1">
                  Explore workflow <ArrowRight size={13} />
                </div>
              </Link>
            ))}
          </div>
        </main>
      </PublicLayout>
    );
  }

  const canonical = `https://teleai.solutioneers.in/solutions/${solution.slug}`;
  return (
    <PublicLayout>
      <Helmet>
        <title>{solution.name} AI Voice Agents — TeleAI</title>
        <meta name="description" content={solution.description} />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={`${solution.name} AI Voice Agents — TeleAI`} />
        <meta property="og:description" content={solution.description} />
        <meta property="og:url" content={canonical} />
      </Helmet>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="space-y-4">
          <Link to="/solutions" className="text-xs text-primary hover:underline">← All Solutions</Link>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground">{solution.name}: {solution.tagline}</h1>
          <p className="text-base text-muted-foreground max-w-3xl">{solution.description}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to={isAuthenticated ? '/dashboard' : '/login'}>
              <Button>{isAuthenticated ? 'Open Dashboard' : 'Get Started'}</Button>
            </Link>
            <a href="/#demo">
              <Button variant="outline">Try Interactive Demo</Button>
            </a>
          </div>
        </div>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Key Operational Capabilities</h2>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {solution.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-2.5">
                  <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <PhoneCall size={17} className="text-primary" /> Simulated Call Transcript
              </h2>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-medium">
                Simulated Example
              </span>
            </div>
            <div className="space-y-2.5 text-xs">
              {solution.sampleCall.map((turn, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg ${turn.speaker === 'AI Agent' ? 'bg-primary/10 text-foreground' : 'bg-muted text-foreground'}`}
                >
                  <div className="font-semibold text-[11px] text-muted-foreground mb-0.5">{turn.speaker}</div>
                  <div>{turn.text}</div>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-border flex flex-wrap gap-2">
              {Object.entries(solution.extracted).map(([k, v]) => (
                <span key={k} className="text-[11px] px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900">
                  <strong>{k}:</strong> {v}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
};

export default SolutionsPage;
