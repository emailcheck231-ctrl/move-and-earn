import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Check, Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';

const TIERS = [
  {
    id: 'basic',
    name: 'Basic Application',
    priceMin: 29,
    priceMax: 79,
    description: 'Perfect for first-time applicants',
    features: [
      'Eligibility assessment',
      'Document guidance',
      'Application formatting',
      'Email support',
      'Processing time: 7-10 days',
    ],
    highlighted: false,
  },
  {
    id: 'priority',
    name: 'Priority Review',
    priceMin: 99,
    priceMax: 199,
    description: 'Fast-tracked processing',
    features: [
      'Everything in Basic',
      'Fast-tracked review (2-3 days)',
      'Priority email support',
      'Interview preparation',
      'Document review calls',
    ],
    highlighted: true,
  },
  {
    id: 'concierge',
    name: 'Full Concierge',
    priceMin: 300,
    priceMax: 1000,
    description: 'Complete done-for-you service',
    features: [
      'Everything in Priority',
      'Dedicated account manager',
      'Full document preparation',
      'Relocation logistics support',
      'Phone support available',
      'Visa interview coaching',
    ],
    highlighted: false,
  },
];

export default function ApplicationCheckout() {
  // Get programId and programName from URL params or state
  const programId = 1; // TODO: Get from URL params
  const programName = 'Selected Program'; // TODO: Get from URL params
  const { user, isAuthenticated } = useAuth();
  const [selectedTier, setSelectedTier] = useState<'basic' | 'priority' | 'concierge' | null>(null);
  const [customPrice, setCustomPrice] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const createApplicationMutation = trpc.applications.create.useMutation();

  const handleSelectTier = (tierId: 'basic' | 'priority' | 'concierge') => {
    setSelectedTier(tierId);
    setCustomPrice(null);
  };

  const handleProceedToCheckout = async () => {
    if (!selectedTier || !programId) {
      alert('Please select a tier and ensure a program is selected');
      return;
    }

    if (!isAuthenticated) {
      alert('Please log in to continue');
      return;
    }

    setIsProcessing(true);

    try {
      const tier = TIERS.find(t => t.id === selectedTier);
      const amount = customPrice || tier!.priceMin;

      // Create application record
      await createApplicationMutation.mutateAsync({
        programId,
        tier: selectedTier,
        amount,
      });

      // In a real implementation, this would redirect to Stripe checkout
      // For now, show a success message
      alert(`Application created! Proceeding to payment of $${amount} for ${tier?.name}`);

      // TODO: Redirect to Stripe checkout session
      // window.location.href = `/checkout?applicationId=${applicationId}`;
    } catch (error) {
      alert('Error creating application. Please try again.');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedTierData = TIERS.find(t => t.id === selectedTier);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-serif font-light">
            Apply to {programName || 'Program'}
          </h1>
          <p className="text-muted text-sm mt-1">Choose your application tier</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Tier Selection */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {TIERS.map(tier => (
            <div
              key={tier.id}
              onClick={() => handleSelectTier(tier.id as any)}
              className={`rounded-xl border-2 p-8 cursor-pointer transition-all ${
                selectedTier === tier.id
                  ? 'border-accent bg-accent/10'
                  : 'border-border bg-card/50 hover:border-accent/50'
              } ${tier.highlighted ? 'md:scale-105' : ''}`}
            >
              {tier.highlighted && (
                <div className="mb-4 inline-block px-3 py-1 bg-secondary/20 border border-secondary rounded-full text-secondary text-xs font-semibold">
                  Most Popular
                </div>
              )}

              <h3 className="text-2xl font-semibold mb-2">{tier.name}</h3>
              <p className="text-muted text-sm mb-4">{tier.description}</p>

              <div className="mb-6">
                <div className="text-4xl font-serif font-bold text-accent">
                  ${tier.priceMin}
                </div>
                <div className="text-sm text-muted">
                  Starting price (up to ${tier.priceMax})
                </div>
              </div>

              <ul className="space-y-3 mb-6">
                {tier.features.map(feature => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSelectTier(tier.id as any)}
                className={`w-full py-2 rounded-lg font-semibold transition-all ${
                  selectedTier === tier.id
                    ? 'bg-accent text-primary-foreground'
                    : 'border border-accent text-accent hover:bg-accent/10'
                }`}
              >
                {selectedTier === tier.id ? 'Selected' : 'Select'}
              </button>
            </div>
          ))}
        </div>

        {/* Custom Price Input (if tier selected) */}
        {selectedTier && selectedTierData && (
          <div className="max-w-2xl mx-auto mb-12 p-8 rounded-xl border border-border bg-card/50">
            <h3 className="text-lg font-semibold mb-4">Customize Your Price</h3>
            <p className="text-muted text-sm mb-4">
              Adjust the price for {selectedTierData.name} (${selectedTierData.priceMin} - ${selectedTierData.priceMax})
            </p>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-2">Price ($)</label>
                <input
                  type="number"
                  min={selectedTierData.priceMin}
                  max={selectedTierData.priceMax}
                  value={customPrice || selectedTierData.priceMin}
                  onChange={e => setCustomPrice(Math.max(selectedTierData.priceMin, parseInt(e.target.value) || selectedTierData.priceMin))}
                  className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-accent"
                />
              </div>
              <div className="text-right">
                <div className="text-sm text-muted mb-2">Total</div>
                <div className="text-3xl font-serif font-bold text-accent">
                  ${customPrice || selectedTierData.priceMin}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Summary and CTA */}
        {selectedTier && selectedTierData && (
          <div className="max-w-2xl mx-auto">
            <div className="p-8 rounded-xl border border-border bg-card/50 mb-6">
              <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
              <div className="space-y-3 mb-6 pb-6 border-b border-border">
                <div className="flex justify-between">
                  <span className="text-muted">Program</span>
                  <span className="font-semibold">{programName || 'Selected Program'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Tier</span>
                  <span className="font-semibold">{selectedTierData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Price</span>
                  <span className="font-semibold text-accent">${customPrice || selectedTierData.priceMin}</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold">Total</span>
                <span className="text-3xl font-serif font-bold text-accent">
                  ${customPrice || selectedTierData.priceMin}
                </span>
              </div>
            </div>

            <button
              onClick={handleProceedToCheckout}
              disabled={isProcessing}
              className="w-full py-4 rounded-lg font-semibold bg-accent text-primary-foreground hover:bg-gold2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                'Proceed to Payment →'
              )}
            </button>

            <p className="text-xs text-muted text-center mt-4">
              Your payment is secure and processed through Stripe. You'll receive a confirmation email immediately after payment.
            </p>
          </div>
        )}

        {/* No Tier Selected */}
        {!selectedTier && (
          <div className="max-w-2xl mx-auto text-center p-8 rounded-xl border border-border bg-card/50">
            <p className="text-muted">Select a tier above to continue</p>
          </div>
        )}
      </main>
    </div>
  );
}
