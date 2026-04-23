/**
 * Shared data structures and constants for the Move & Earn platform
 */

export const COUNTRIES = [
  {
    id: 1,
    name: "Italy",
    flag: "🇮🇹",
    country: "Italy",
    region: "Europe",
    prize: "€30,000 Village Grant",
    prizeShort: "€30K",
    desc: "Relocate to rural villages and receive up to €30,000 in grants plus tax incentives.",
    img: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=700&q=80",
    disneyNearby: false,
  },
  {
    id: 2,
    name: "Japan",
    flag: "🇯🇵",
    country: "Japan",
    region: "Asia",
    prize: "¥4.8M Rural Program",
    prizeShort: "¥4.8M",
    desc: "Japan's rural revitalization program offers up to ¥4.8 million for relocating professionals.",
    img: "https://images.unsplash.com/photo-1540959375944-7049f642e9a0?w=700&q=80",
    disneyNearby: false,
  },
  {
    id: 3,
    name: "Greece",
    flag: "🇬🇷",
    country: "Greece",
    region: "Europe",
    prize: "50% Tax Reduction (7 years)",
    prizeShort: "50% Tax",
    desc: "Enjoy 7 years of 50% income tax reduction plus residency benefits.",
    img: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=700&q=80",
    disneyNearby: false,
  },
  {
    id: 4,
    name: "Portugal",
    flag: "🇵🇹",
    country: "Portugal",
    region: "Europe",
    prize: "$10K-$50K Grants",
    prizeShort: "$10K-50K",
    desc: "Portugal's startup visa and relocation grants for entrepreneurs and remote workers.",
    img: "https://images.unsplash.com/photo-1555881286-cb6efe2b60de?w=700&q=80",
    disneyNearby: false,
  },
  {
    id: 5,
    name: "Spain",
    flag: "🇪🇸",
    country: "Spain",
    region: "Europe",
    prize: "Digital Nomad Visa",
    prizeShort: "Nomad Visa",
    desc: "Spain's digital nomad visa with residency and tax benefits for remote workers.",
    img: "https://images.unsplash.com/photo-1562883676-8c5fbf5a4d6e?w=700&q=80",
    disneyNearby: false,
  },
  {
    id: 6,
    name: "Estonia",
    flag: "🇪🇪",
    country: "Estonia",
    region: "Europe",
    prize: "e-Residency Program",
    prizeShort: "e-Residency",
    desc: "Estonia's digital residency for entrepreneurs with startup grants and tax incentives.",
    img: "https://images.unsplash.com/photo-1570129477492-45a003537e1f?w=700&q=80",
    disneyNearby: false,
  },
  {
    id: 7,
    name: "Thailand",
    flag: "🇹🇭",
    country: "Thailand",
    region: "Asia",
    prize: "Elite Visa + Grants",
    prizeShort: "Elite Visa",
    desc: "Thailand's Elite visa with long-term residency and relocation support.",
    img: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=700&q=80",
    disneyNearby: false,
  },
  {
    id: 8,
    name: "Mexico",
    flag: "🇲🇽",
    country: "Mexico",
    region: "Americas",
    prize: "$20K-$100K Grants",
    prizeShort: "$20K-100K",
    desc: "Mexico's remote worker visa and startup grants for digital entrepreneurs.",
    img: "https://images.unsplash.com/photo-1518639500846-e89400c0b1ba?w=700&q=80",
    disneyNearby: true,
  },
];

export const TESTIMONIALS = [
  {
    name: "Sarah Chen",
    journey: "San Francisco → Italy",
    quote: "Move & Earn made the entire process seamless. I got my €30,000 grant within 3 months and now I'm running my startup from a beautiful Tuscan village.",
    stars: 5,
    initials: "SC",
  },
  {
    name: "James Rodriguez",
    journey: "London → Portugal",
    quote: "The application support was incredible. They guided me through every step and I was approved for the startup visa with significant tax benefits.",
    stars: 5,
    initials: "JR",
  },
  {
    name: "Yuki Tanaka",
    journey: "Tokyo → Greece",
    quote: "As a freelancer, the 50% tax reduction for 7 years is life-changing. Move & Earn's team made relocation stress-free.",
    stars: 5,
    initials: "YT",
  },
  {
    name: "Emma Wilson",
    journey: "Sydney → Spain",
    quote: "The digital nomad visa process was confusing until Move & Earn broke it down. Now I'm living in Barcelona with full residency.",
    stars: 5,
    initials: "EW",
  },
];

export const FAQS = [
  {
    question: "How long does the application process take?",
    answer: "Most applications are reviewed within 5-7 business days. Priority Review tier expedites this to 2-3 days. Full Concierge includes dedicated support throughout.",
  },
  {
    question: "What documents do I need to apply?",
    answer: "Required documents vary by program but typically include passport, proof of income, and professional credentials. Our dashboard provides a personalized checklist.",
  },
  {
    question: "Can I apply to multiple countries?",
    answer: "Absolutely! Many users apply to 3-5 countries. Our platform lets you save applications and track progress for each.",
  },
  {
    question: "What if my application is rejected?",
    answer: "We provide detailed feedback and can help you reapply. Our Full Concierge tier includes unlimited reapplication support.",
  },
  {
    question: "Is there a refund policy?",
    answer: "Yes. If your application is rejected, we offer a 50% refund. Full Concierge tier includes a satisfaction guarantee.",
  },
  {
    question: "How do I access the premium dashboard?",
    answer: "After your first application is submitted, you can upgrade to Premium ($10-25/month) to unlock saved applications, match scoring, and alerts.",
  },
];

export const PRICING_TIERS = [
  {
    name: "Basic Application",
    price: "$29–$79",
    description: "Perfect for first-time applicants",
    features: [
      "Eligibility assessment",
      "Document guidance",
      "Application formatting",
      "Email support",
    ],
  },
  {
    name: "Priority Review",
    price: "$99–$199",
    description: "Fast-tracked processing",
    features: [
      "Everything in Basic",
      "2-3 day review",
      "Priority support",
      "Interview prep",
      "Visa consultation",
    ],
  },
  {
    name: "Full Concierge",
    price: "$300–$1,000+",
    description: "Complete done-for-you service",
    features: [
      "Everything in Priority",
      "Dedicated account manager",
      "Document preparation",
      "Relocation logistics",
      "Post-approval support",
      "Unlimited reapplications",
    ],
  },
];

export const SUBSCRIPTION_TIERS = [
  {
    name: "Free",
    price: "$0/month",
    description: "Browse and explore",
    features: [
      "Browse all countries",
      "View grant amounts",
      "Read program details",
      "Basic FAQ access",
    ],
  },
  {
    name: "Premium",
    price: "$10–$25/month",
    description: "Unlock full platform",
    features: [
      "Everything in Free",
      "Saved applications",
      "AI match scoring",
      "Progress tracking",
      "Visa checklists",
      "Program alerts",
      "Priority support",
    ],
  },
];
