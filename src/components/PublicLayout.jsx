import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Button from './ui/Button';
import { getSession } from '../lib/auth';
import { SOLUTIONS } from '../data/solutionsData';

const PublicLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);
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

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-lg text-foreground">
            <img src="/logo.svg" alt="TeleAI" className="w-9 h-9 rounded-full" />
            <span>TeleAI</span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="/#product" className="hover:text-foreground transition-colors">Product</a>
            <Link to="/solutions" className="hover:text-foreground transition-colors">Solutions</Link>
            <a href="/#integrations" className="hover:text-foreground transition-colors">Integrations</a>
            <a href="/#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="/#developer-api" className="hover:text-foreground transition-colors">Docs</a>
            <a href="/#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="sm">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground px-3 py-1.5">
                  Sign In
                </Link>
                <Link to="/login">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Toggle navigation"
            className="md:hidden p-2 rounded-lg border border-border text-foreground"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-card px-4 py-4 space-y-3 text-sm">
            <div className="flex flex-col gap-2">
              <a href="/#product" onClick={() => setMobileOpen(false)} className="py-1 text-foreground">Product</a>
              <Link to="/solutions" onClick={() => setMobileOpen(false)} className="py-1 text-foreground">Solutions</Link>
              <a href="/#integrations" onClick={() => setMobileOpen(false)} className="py-1 text-foreground">Integrations</a>
              <a href="/#pricing" onClick={() => setMobileOpen(false)} className="py-1 text-foreground">Pricing</a>
              <a href="/#developer-api" onClick={() => setMobileOpen(false)} className="py-1 text-foreground">Docs</a>
              <a href="/#faq" onClick={() => setMobileOpen(false)} className="py-1 text-foreground">FAQ</a>
            </div>
            <div className="pt-2 border-t border-border flex gap-2">
              {isAuthenticated ? (
                <Link to="/dashboard" className="w-full" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full" size="sm">Open Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full" size="sm">Sign In</Button>
                  </Link>
                  <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full" size="sm">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-border bg-card mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-bold text-foreground">
              <img src="/logo.svg" alt="TeleAI" className="w-7 h-7 rounded-full" />
              <span>TeleAI</span>
            </div>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Independent, tenant-isolated AI voice communication SaaS for inbound &amp; outbound calling, IVR, call intelligence, and workflow automation.
            </p>
            <p className="text-xs text-muted-foreground">
              Contact: <a href="mailto:support@solutioneers.in" className="text-primary hover:underline">support@solutioneers.in</a>
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-foreground">Platform</div>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              <li><a href="/#product" className="hover:text-foreground">Capabilities</a></li>
              <li><a href="/#demo" className="hover:text-foreground">Interactive Demo</a></li>
              <li><a href="/#integrations" className="hover:text-foreground">CRM &amp; Channel Integrations</a></li>
              <li><a href="/#developer-api" className="hover:text-foreground">Developer API &amp; Webhooks</a></li>
              <li><a href="/#pricing" className="hover:text-foreground">Pricing &amp; BYOK</a></li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-foreground">Solutions</div>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              {SOLUTIONS.slice(0, 4).map((s) => (
                <li key={s.slug}><Link to={`/solutions/${s.slug}`} className="hover:text-foreground">{s.name}</Link></li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-foreground">More Use Cases &amp; Legal</div>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              {SOLUTIONS.slice(4).map((s) => (
                <li key={s.slug}><Link to={`/solutions/${s.slug}`} className="hover:text-foreground">{s.name}</Link></li>
              ))}
              <li className="pt-2"><Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-foreground">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border py-4 px-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} TeleAI by Solutioneers Infotech Pvt. Ltd. • Secured by Secureflow by Solutioneers.
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
