import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ChevronRight, LogOut, Home, FileText, Heart, Settings, BarChart3 } from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'browse' | 'applications' | 'saved' | 'subscription' | 'settings'>('browse');

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold">
            Move<span className="text-accent">&</span>Earn
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <div className="font-semibold">{user?.name || 'User'}</div>
              <div className="text-muted text-xs">{user?.email}</div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-card transition-colors text-muted hover:text-foreground"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-80px)]">
        {/* Sidebar Navigation */}
        <aside className="w-64 border-r border-border bg-card/30 p-6">
          <nav className="space-y-2">
            {[
              { id: 'browse', label: 'Browse Countries', icon: Home },
              { id: 'applications', label: 'My Applications', icon: FileText },
              { id: 'saved', label: 'Saved Programs', icon: Heart },
              { id: 'subscription', label: 'Subscription', icon: BarChart3 },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  activeTab === item.id
                    ? 'bg-accent text-primary-foreground'
                    : 'text-muted hover:bg-card hover:text-foreground'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {activeTab === 'browse' && <BrowseCountriesTab />}
          {activeTab === 'applications' && <ApplicationsTab />}
          {activeTab === 'saved' && <SavedTab />}
          {activeTab === 'subscription' && <SubscriptionTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </main>
      </div>
    </div>
  );
}

function BrowseCountriesTab() {
  return (
    <div>
      <h1 className="text-4xl font-serif font-light mb-2">Browse Countries</h1>
      <p className="text-muted mb-8">Explore verified relocation programs and find your perfect destination.</p>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { name: 'Italy', flag: '🇮🇹', grant: '€30K', desc: 'Village relocation grants' },
          { name: 'Japan', flag: '🇯🇵', grant: '¥4.8M', desc: 'Rural revitalization program' },
          { name: 'Greece', flag: '🇬🇷', grant: '50% Tax', desc: '7-year tax reduction' },
          { name: 'Portugal', flag: '🇵🇹', grant: '$50K', desc: 'Startup visa program' },
          { name: 'Spain', flag: '🇪🇸', grant: 'Visa', desc: 'Digital nomad visa' },
          { name: 'Estonia', flag: '🇪🇪', grant: 'Grants', desc: 'e-Residency program' },
        ].map(country => (
          <div key={country.name} className="p-6 rounded-xl border border-border bg-card/50 hover:border-accent/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-semibold">{country.name}</h3>
              <span className="text-3xl">{country.flag}</span>
            </div>
            <div className="text-accent font-semibold mb-2">{country.grant}</div>
            <p className="text-sm text-muted mb-4">{country.desc}</p>
            <button className="w-full py-2 rounded-lg font-semibold text-accent border border-accent hover:bg-accent/10 transition-all">
              View Details →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ApplicationsTab() {
  return (
    <div>
      <h1 className="text-4xl font-serif font-light mb-2">My Applications</h1>
      <p className="text-muted mb-8">Track your active applications and their status.</p>

      <div className="space-y-4">
        {[
          { country: 'Italy', tier: 'Basic', status: 'Pending', progress: 25 },
          { country: 'Portugal', tier: 'Priority Review', status: 'Under Review', progress: 60 },
          { country: 'Greece', tier: 'Full Concierge', status: 'Approved', progress: 100 },
        ].map(app => (
          <div key={app.country} className="p-6 rounded-xl border border-border bg-card/50">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold">{app.country}</h3>
                <p className="text-sm text-muted">{app.tier} Tier</p>
              </div>
              <div className={`px-4 py-2 rounded-full text-sm font-semibold ${
                app.status === 'Approved' ? 'bg-secondary/20 text-secondary' :
                app.status === 'Under Review' ? 'bg-accent/20 text-accent' :
                'bg-muted/20 text-muted'
              }`}>
                {app.status}
              </div>
            </div>
            <div className="w-full bg-border rounded-full h-2">
              <div
                className="bg-accent h-2 rounded-full transition-all"
                style={{ width: `${app.progress}%` }}
              />
            </div>
            <p className="text-xs text-muted mt-2">{app.progress}% Complete</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SavedTab() {
  return (
    <div>
      <h1 className="text-4xl font-serif font-light mb-2">Saved Programs</h1>
      <p className="text-muted mb-8">Your bookmarked relocation programs and match scores.</p>

      <div className="grid md:grid-cols-2 gap-6">
        {[
          { country: 'Japan', matchScore: 92, reason: 'Tech professional, English speaker' },
          { country: 'Estonia', matchScore: 88, reason: 'Startup founder, digital skills' },
          { country: 'Thailand', matchScore: 85, reason: 'Remote worker, flexible timeline' },
        ].map(saved => (
          <div key={saved.country} className="p-6 rounded-xl border border-border bg-card/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-semibold">{saved.country}</h3>
              <div className="text-center">
                <div className="text-3xl font-serif font-bold text-secondary">{saved.matchScore}%</div>
                <div className="text-xs text-muted">Match</div>
              </div>
            </div>
            <p className="text-sm text-muted mb-4">{saved.reason}</p>
            <button className="w-full py-2 rounded-lg font-semibold text-accent border border-accent hover:bg-accent/10 transition-all">
              Apply Now →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SubscriptionTab() {
  return (
    <div>
      <h1 className="text-4xl font-serif font-light mb-2">Premium Subscription</h1>
      <p className="text-muted mb-8">Unlock powerful features with a premium subscription.</p>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl">
        {[
          {
            name: 'Free',
            price: '$0/month',
            current: true,
            features: ['Browse countries', 'View grant amounts', 'Basic FAQ access'],
          },
          {
            name: 'Premium',
            price: '$15/month',
            current: false,
            features: ['Saved applications', 'AI match scoring', 'Progress tracking', 'Visa checklists', 'Program alerts', 'Priority support'],
          },
        ].map(plan => (
          <div
            key={plan.name}
            className={`p-8 rounded-xl border transition-all ${
              plan.current
                ? 'border-accent bg-accent/10'
                : 'border-border bg-card/50 hover:border-accent/50'
            }`}
          >
            <h3 className="text-2xl font-semibold mb-2">{plan.name}</h3>
            <div className="text-3xl font-serif font-bold text-accent mb-6">{plan.price}</div>
            <ul className="space-y-3 mb-8">
              {plan.features.map(feature => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  <ChevronRight className="w-4 h-4 text-secondary" />
                  {feature}
                </li>
              ))}
            </ul>
            <button
              disabled={plan.current}
              className={`w-full py-2 rounded-lg font-semibold transition-all ${
                plan.current
                  ? 'bg-accent/20 text-accent cursor-default'
                  : 'bg-accent text-primary-foreground hover:bg-gold2'
              }`}
            >
              {plan.current ? 'Current Plan' : 'Upgrade Now'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsTab() {
  return (
    <div>
      <h1 className="text-4xl font-serif font-light mb-2">Settings</h1>
      <p className="text-muted mb-8">Manage your account and preferences.</p>

      <div className="max-w-2xl space-y-6">
        <div className="p-6 rounded-xl border border-border bg-card/50">
          <h3 className="text-lg font-semibold mb-4">Profile Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <input
                type="text"
                placeholder="Your name"
                className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder-muted focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                placeholder="your@email.com"
                className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder-muted focus:outline-none focus:border-accent"
              />
            </div>
            <button className="px-6 py-2 rounded-lg font-semibold bg-accent text-primary-foreground hover:bg-gold2 transition-all">
              Save Changes
            </button>
          </div>
        </div>

        <div className="p-6 rounded-xl border border-border bg-card/50">
          <h3 className="text-lg font-semibold mb-4">Preferences</h3>
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4" />
              <span className="text-sm">Email notifications for new programs</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4" />
              <span className="text-sm">Application status updates</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4" />
              <span className="text-sm">Marketing emails</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
