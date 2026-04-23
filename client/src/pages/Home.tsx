import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { COUNTRIES, TESTIMONIALS, FAQS } from '@shared/data';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';
import { ChevronDown, Check } from 'lucide-react';

export default function Home() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goToDash = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      window.location.href = getLoginUrl();
    }
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full bg-background text-foreground">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 transition-all duration-300 ${
        scrolled ? 'bg-black/95 backdrop-blur-md shadow-lg' : 'bg-black/50 backdrop-blur-sm'
      }`}>
      <div className="text-2xl font-bold tracking-tight cursor-pointer" onClick={() => navigate('/')}>
        Move<span className="text-accent">&</span>Earn
      </div>
        <div className="hidden md:flex items-center gap-8">
          {['about', 'countries', 'how', 'faq'].map(id => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="text-sm font-medium text-muted hover:text-accent transition-colors"
            >
              {id === 'how' ? 'How It Works' : id.charAt(0).toUpperCase() + id.slice(1)}
            </button>
          ))}
        </div>
        <button
          onClick={goToDash}
          className="px-6 py-2 rounded-lg font-medium text-sm bg-accent text-primary-foreground hover:bg-gold2 transition-all"
        >
          {isAuthenticated ? 'Dashboard' : 'Get Started'}
        </button>
      </nav>

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center relative overflow-hidden pt-20">
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-to-b from-accent/10 via-transparent to-transparent" />
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 bg-accent/10 border border-accent/30 rounded-full animate-fadeUp">
            <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
            <span className="text-sm font-medium text-accent">Verified Programs · 2025–2026</span>
          </div>

          <h1 className="text-6xl md:text-7xl font-serif font-light mb-6 animate-fadeUp" style={{ animationDelay: '0.1s' }}>
            <em className="text-accent not-italic">Relocate.</em> <strong className="font-bold">Earn.</strong>
            <br />
            Build a New Life<br />Abroad.
          </h1>

          <p className="text-lg md:text-xl text-muted mb-12 max-w-2xl mx-auto animate-fadeUp" style={{ animationDelay: '0.2s' }}>
            Governments worldwide are paying skilled individuals, families, and entrepreneurs to relocate and revitalize their communities. Connect to verified incentive programs offering up to <strong>$90,000</strong> in cash grants, tax breaks, and startup funding.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fadeUp" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={goToDash}
              className="px-8 py-4 rounded-lg font-semibold bg-accent text-primary-foreground hover:bg-gold2 transition-all transform hover:scale-105"
            >
              Start Your Application →
            </button>
            <button
              onClick={() => scrollTo('countries')}
              className="px-8 py-4 rounded-lg font-semibold border-2 border-accent text-accent hover:bg-accent/10 transition-all"
            >
              Browse Countries
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16 animate-fadeUp" style={{ animationDelay: '0.4s' }}>
            {[
              { value: '8+', label: 'Countries' },
              { value: '$90K', label: 'Max Grant' },
              { value: '2,400+', label: 'Applicants' },
              { value: '94%', label: 'Success Rate' },
            ].map(stat => (
              <div key={stat.label} className="p-4 rounded-lg bg-card/50 border border-border">
                <div className="text-3xl font-serif font-bold text-accent">{stat.value}</div>
                <div className="text-xs text-muted uppercase tracking-wider mt-2">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Scroll indicator */}
          <div className="flex flex-col items-center gap-2 animate-pulse">
            <span className="text-xs text-muted uppercase tracking-widest">Discover</span>
            <ChevronDown className="w-5 h-5 text-accent" />
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="border-y border-border bg-card/30 py-4 overflow-hidden">
        <div className="flex gap-8 animate-marquee whitespace-nowrap">
          {[...COUNTRIES, ...COUNTRIES].map((c, i) => (
            <div key={i} className="flex items-center gap-3 px-8">
              <span className="text-2xl">{c.flag}</span>
              <strong className="text-accent">{c.name}</strong>
              <span className="text-muted">— {c.prizeShort}</span>
            </div>
          ))}
        </div>
      </div>

      {/* About Section */}
      <section id="about" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="text-accent text-sm font-semibold uppercase tracking-wider mb-4">About Move & Earn</div>
              <h2 className="text-5xl font-serif font-light mb-8">
                The world is <em className="text-accent not-italic">paying</em> people<br />to move. Are you ready?
              </h2>
              <div className="space-y-6 text-muted leading-relaxed">
                <p>
                  Across Europe, Asia, and the Americas, governments are fighting population decline, brain drain, and shrinking economies — their solution is <strong className="text-foreground">financial incentives</strong> for people willing to relocate and contribute.
                </p>
                <p>
                  Move & Earn aggregates, verifies, and simplifies access to these real government programs. We handle the research, the paperwork guidance, and the verification process — you handle the exciting part: <strong className="text-foreground">choosing your new life</strong>.
                </p>
                <p>
                  From Italy's €30,000 village grants and Japan's ¥4.8M rural program to Greece's 7-year 50% income tax reduction, every program is real, researched, and actionable.
                </p>
              </div>
              <button
                onClick={goToDash}
                className="mt-8 px-8 py-3 rounded-lg font-semibold bg-accent text-primary-foreground hover:bg-gold2 transition-all"
              >
                Apply Now →
              </button>
            </div>
            <div className="relative">
              <div className="rounded-2xl overflow-hidden border border-border h-96">
                <img
                  src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=700&q=80"
                  alt="Travel"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 p-6 bg-card border border-border rounded-lg backdrop-blur-md">
                <div className="text-4xl font-serif font-bold text-secondary">94%</div>
                <div className="text-sm text-muted mt-2">Application success rate<br />for qualified applicants</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-24 px-6 bg-card/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-accent text-sm font-semibold uppercase tracking-wider mb-4">Process</div>
            <h2 className="text-5xl font-serif font-light">
              Three steps to your new <em className="text-accent not-italic">home</em>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                num: '01',
                icon: '🌍',
                title: 'Choose Your Country',
                desc: 'Browse 8+ verified countries with active relocation incentive programs. Filter by region, grant amount, and lifestyle.',
              },
              {
                num: '02',
                icon: '📋',
                title: 'Submit Your Application',
                desc: 'Complete our streamlined dashboard. Admin reviews your eligibility within 5–7 days and activates your document portal.',
              },
              {
                num: '03',
                icon: '💰',
                title: 'Receive Your Incentives',
                desc: 'Once approved, we liaise with the host country\'s program coordinators. Grants are disbursed per the official timeline.',
              },
            ].map(step => (
              <div
                key={step.num}
                className="p-8 rounded-xl border border-border bg-card/50 hover:border-accent/50 transition-all group"
              >
                <div className="text-6xl font-serif font-light text-accent/20 mb-4 group-hover:text-accent/40 transition-colors">
                  {step.num}
                </div>
                <div className="text-3xl mb-4">{step.icon}</div>
                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-muted leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Countries Section */}
      <section id="countries" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-accent text-sm font-semibold uppercase tracking-wider mb-4">Destinations</div>
            <h2 className="text-5xl font-serif font-light">
              Countries that will <em className="text-accent not-italic">pay you</em> to arrive
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {COUNTRIES.map(country => (
              <div
                key={country.id}
                className="rounded-xl overflow-hidden border border-border bg-card/50 hover:border-accent/50 hover:shadow-xl transition-all group cursor-pointer"
                onClick={goToDash}
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={country.img}
                    alt={country.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 px-3 py-1 bg-black/70 border border-accent rounded-full text-accent text-sm font-semibold">
                    {country.prizeShort}
                  </div>
                  {country.disneyNearby && (
                    <div className="absolute top-4 left-4 px-3 py-1 bg-secondary/70 border border-secondary rounded-full text-white text-sm font-semibold">
                      🏰 Disney Nearby
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-2xl font-semibold">{country.name}</h3>
                    <span className="text-3xl">{country.flag}</span>
                  </div>
                  <div className="text-accent font-semibold mb-2">{country.prize}</div>
                  <p className="text-muted text-sm mb-4 leading-relaxed">{country.desc}</p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    <span className="px-3 py-1 bg-border rounded-full text-xs font-medium text-foreground">
                      {country.region}
                    </span>
                    {country.disneyNearby && (
                      <span className="px-3 py-1 bg-secondary/20 rounded-full text-xs font-medium text-secondary">
                        🏰 Disney Park
                      </span>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      goToDash();
                    }}
                    className="w-full py-2 rounded-lg font-semibold text-accent border border-accent hover:bg-accent/10 transition-all"
                  >
                    Apply to This Program →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 bg-card/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-accent text-sm font-semibold uppercase tracking-wider mb-4">Stories</div>
            <h2 className="text-5xl font-serif font-light">
              People who <em className="text-accent not-italic">moved</em> and earned
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {TESTIMONIALS.map(testimonial => (
              <div key={testimonial.name} className="p-8 rounded-xl border border-border bg-card/50">
                <div className="flex mb-4">
                  {[...Array(testimonial.stars)].map((_, i) => (
                    <span key={i} className="text-accent text-lg">★</span>
                  ))}
                </div>
                <p className="text-muted leading-relaxed mb-6">{testimonial.quote}</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center font-semibold text-accent">
                    {testimonial.initials}
                  </div>
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted">{testimonial.journey}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-accent text-sm font-semibold uppercase tracking-wider mb-4">Pricing</div>
            <h2 className="text-5xl font-serif font-light">
              Simple, transparent <em className="text-accent not-italic">pricing</em>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Basic',
                price: '$29–$79',
                desc: 'Perfect for first-time applicants',
                features: ['Eligibility assessment', 'Document guidance', 'Application formatting', 'Email support'],
              },
              {
                name: 'Priority Review',
                price: '$99–$199',
                desc: 'Fast-tracked processing',
                features: ['Everything in Basic', '2-3 day review', 'Priority support', 'Interview prep'],
                highlighted: true,
              },
              {
                name: 'Full Concierge',
                price: '$300–$1,000+',
                desc: 'Complete done-for-you service',
                features: ['Everything in Priority', 'Dedicated account manager', 'Document preparation', 'Relocation logistics'],
              },
            ].map(tier => (
              <div
                key={tier.name}
                className={`p-8 rounded-xl border transition-all ${
                  tier.highlighted
                    ? 'border-accent bg-accent/10 scale-105'
                    : 'border-border bg-card/50 hover:border-accent/50'
                }`}
              >
                <h3 className="text-2xl font-semibold mb-2">{tier.name}</h3>
                <div className="text-3xl font-serif font-bold text-accent mb-2">{tier.price}</div>
                <p className="text-sm text-muted mb-6">{tier.desc}</p>
                <ul className="space-y-3 mb-8">
                  {tier.features.map(feature => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-secondary" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={goToDash}
                  className={`w-full py-2 rounded-lg font-semibold transition-all ${
                    tier.highlighted
                      ? 'bg-accent text-primary-foreground hover:bg-gold2'
                      : 'border border-accent text-accent hover:bg-accent/10'
                  }`}
                >
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 px-6 bg-card/30">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-accent text-sm font-semibold uppercase tracking-wider mb-4">FAQ</div>
            <h2 className="text-5xl font-serif font-light">
              Frequently asked <em className="text-accent not-italic">questions</em>
            </h2>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-6 flex items-center justify-between hover:bg-card/50 transition-colors"
                >
                  <span className="font-semibold text-left">{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-accent transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-6 pb-6 text-muted border-t border-border">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-24 px-6 bg-gradient-to-r from-accent/20 to-secondary/20 border-t border-border">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-serif font-light mb-6">
            Ready to start your <em className="text-accent not-italic">relocation journey?</em>
          </h2>
          <p className="text-lg text-muted mb-8">
            Join thousands of people who've already discovered their new home abroad.
          </p>
          <button
            onClick={goToDash}
            className="px-8 py-4 rounded-lg font-semibold bg-accent text-primary-foreground hover:bg-gold2 transition-all transform hover:scale-105"
          >
            Start Your Application Today →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-6 bg-card/30">
        <div className="max-w-6xl mx-auto text-center text-muted text-sm">
          <p>© 2025 Move & Earn. All rights reserved. | Helping you relocate and earn worldwide.</p>
        </div>
      </footer>
    </div>
  );
}
