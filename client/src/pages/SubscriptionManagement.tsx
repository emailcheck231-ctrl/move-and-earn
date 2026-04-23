import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Check, Loader2, X } from 'lucide-react';
import { trpc } from '@/lib/trpc';

const SUBSCRIPTION_TIERS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    description: 'Browse and explore programs',
    features: [
      'Browse all countries and programs',
      'View program details',
      'Basic eligibility information',
      'Limited to 3 saved programs',
    ],
    limitations: [
      'No AI match scoring',
      'No progress tracking',
      'No visa checklists',
      'No program alerts',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 19.99,
    priceRange: '$10–$25/month',
    description: 'Full access to all features',
    features: [
      'Unlimited saved applications',
      'AI-powered country matching',
      'Progress tracking for each application',
      'Visa & relocation checklists',
      'Alerts for new matching programs',
      'Priority email support',
      'Monthly strategy calls',
      'Access to exclusive resources',
    ],
    highlighted: true,
  },
];

export default function SubscriptionManagement() {
  const { user, isAuthenticated } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: subscription } = trpc.subscriptions.getUser.useQuery();
  const upgradeMutation = trpc.subscriptions.upgrade.useMutation();

  const handleUpgrade = async () => {
    if (!isAuthenticated) {
      alert('Please log in to upgrade');
      return;
    }

    setIsProcessing(true);

    try {
      // In a real implementation, this would create a Stripe checkout session
      // For now, just show a message
      alert('Stripe integration pending. Please provide your API keys to enable payments.');

      // TODO: Redirect to Stripe checkout
      // const session = await createCheckoutSession({ tier: 'premium' });
      // window.location.href = session.url;
    } catch (error) {
      alert('Error processing upgrade. Please try again.');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const currentTier = subscription?.tier || 'free';
  const currentPrice = typeof subscription?.monthlyPrice === 'number' ? subscription.monthlyPrice : 0;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-serif font-light">Subscription Plans</h1>
          <p className="text-muted text-sm mt-1">Choose the plan that works for you</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Current Subscription Info */}
        {isAuthenticated && (
          <div className="mb-12 p-6 rounded-xl border border-border bg-card/50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Current Plan</h3>
                <p className="text-muted text-sm">
                  You are currently on the <span className="font-semibold capitalize">{currentTier}</span> plan
                  {currentPrice > 0 && ` (${currentPrice}/month)`}
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-serif font-bold text-accent">${currentPrice}</div>
                <div className="text-xs text-muted uppercase tracking-wider">per month</div>
              </div>
            </div>
          </div>
        )}

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {SUBSCRIPTION_TIERS.map(tier => (
            <div
              key={tier.id}
              className={`rounded-xl border-2 p-8 transition-all ${
                currentTier === tier.id
                  ? 'border-accent bg-accent/10'
                  : 'border-border bg-card/50'
              } ${tier.highlighted ? 'md:scale-105' : ''}`}
            >
              {tier.highlighted && (
                <div className="mb-4 inline-block px-3 py-1 bg-secondary/20 border border-secondary rounded-full text-secondary text-xs font-semibold">
                  Most Popular
                </div>
              )}

              <h3 className="text-2xl font-semibold mb-2">{tier.name}</h3>
              <p className="text-muted text-sm mb-6">{tier.description}</p>

              <div className="mb-6">
                <div className="text-4xl font-serif font-bold text-accent">
                  ${tier.price}
                </div>
                {tier.priceRange && (
                  <div className="text-sm text-muted">{tier.priceRange}</div>
                )}
                {(tier.price as number) > 0 && (
                  <div className="text-xs text-muted mt-1">billed monthly</div>
                )}
              </div>

              {/* Features */}
              <div className="mb-6 pb-6 border-b border-border">
                <h4 className="text-sm font-semibold mb-3 text-muted uppercase">Included</h4>
                <ul className="space-y-2">
                  {tier.features.map(feature => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Limitations (for Free tier) */}
              {tier.limitations && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold mb-3 text-muted uppercase">Not Included</h4>
                  <ul className="space-y-2">
                    {tier.limitations.map(limitation => (
                      <li key={limitation} className="flex items-start gap-3">
                        <X className="w-5 h-5 text-muted flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-muted">{limitation}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* CTA */}
              {currentTier === tier.id ? (
                <button
                  disabled
                  className="w-full py-2 rounded-lg font-semibold bg-muted/20 text-muted cursor-default"
                >
                  Current Plan
                </button>
              ) : (
                <button
                  onClick={handleUpgrade}
                  disabled={isProcessing}
                  className={`w-full py-2 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                    tier.highlighted
                      ? 'bg-accent text-primary-foreground hover:bg-gold2 disabled:opacity-50'
                      : 'border border-accent text-accent hover:bg-accent/10 disabled:opacity-50'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    tier.id === 'free' ? 'Downgrade' : 'Upgrade Now'
                  )}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto">
          <h3 className="text-2xl font-serif font-light mb-8">Frequently Asked Questions</h3>

          <div className="space-y-6">
            {[
              {
                q: 'Can I change my plan anytime?',
                a: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.',
              },
              {
                q: 'What payment methods do you accept?',
                a: 'We accept all major credit and debit cards through Stripe. Your payment information is secure and encrypted.',
              },
              {
                q: 'Is there a free trial?',
                a: 'Yes! Start with our Free plan to explore programs. Upgrade to Premium anytime to unlock all features.',
              },
              {
                q: 'Can I cancel my subscription?',
                a: 'Absolutely. You can cancel anytime from your account settings. No questions asked.',
              },
              {
                q: 'What happens to my data if I downgrade?',
                a: 'Your saved applications and profile data remain intact. You\'ll just lose access to premium features.',
              },
            ].map((item, idx) => (
              <div key={idx} className="p-6 rounded-lg border border-border bg-card/50">
                <h4 className="font-semibold mb-2">{item.q}</h4>
                <p className="text-muted text-sm">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="mt-12 p-6 rounded-lg bg-card/50 border border-border text-sm text-muted">
          <p>
            <strong>Note:</strong> Stripe payment processing is pending. Once you provide your Stripe API keys, you'll be able to upgrade to Premium and access all features.
          </p>
        </div>
      </main>
    </div>
  );
}
