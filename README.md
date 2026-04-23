# Move & Earn - Global Relocation Platform

A comprehensive full-stack web platform that helps users discover, apply for, and manage international remote work visa and relocation grant programs. Built with React, Express, tRPC, Drizzle ORM, and Tailwind CSS.

## 🌍 Features

### Public Landing Page
- Hero section with compelling value proposition
- Country showcase with grant information
- How-it-works process explanation
- Testimonials and social proof
- FAQ section
- Responsive design with dark gold/teal theme

### Country Browser
- Browse 8+ verified international programs
- Free exploration with search and filtering
- AI-powered match scoring based on user profile
- Personalized country recommendations
- Grant amount and eligibility information

### Tiered Application Funnel
- **Basic Application** ($29–$79): Eligibility check, document guidance, application formatting
- **Priority Review** ($99–$199): Fast-tracked processing, interview prep, priority support
- **Full Concierge** ($300–$1,000+): Done-for-you service, dedicated account manager, visa coaching

### Premium Dashboard Subscription
- **Free Tier**: Browse and explore programs
- **Premium Tier** ($10–$25/month):
  - Unlimited saved applications
  - AI-powered country matching
  - Progress tracking
  - Visa & relocation checklists
  - Alerts for new programs
  - Priority support

### Admin Panel
- Lead management and filtering
- Quality-based lead segmentation (high/medium/low)
- CSV export for lead distribution
- Analytics dashboard
- User and program management

### AI Integration
- LLM-powered match scoring
- Personalized recommendations
- Profile-based eligibility assessment

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS 4, shadcn/ui
- **Backend**: Express 4, Node.js, tRPC 11
- **Database**: MySQL/TiDB with Drizzle ORM
- **Authentication**: Manus OAuth
- **Testing**: Vitest
- **Styling**: Cormorant Garamond serif, dark gold/teal design system

## 📋 Prerequisites

- Node.js 22+
- pnpm 10+
- MySQL/TiDB database
- Manus account with OAuth configured

## 🚀 Getting Started

### 1. Install Dependencies

```bash
cd move-and-earn
pnpm install
```

### 2. Environment Setup

Create a `.env` file with required variables (automatically injected by Manus):

```env
DATABASE_URL=mysql://user:password@host/database
JWT_SECRET=your-secret-key
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
```

### 3. Database Setup

```bash
# Generate migrations
pnpm drizzle-kit generate

# Apply migrations
pnpm drizzle-kit migrate
```

### 4. Development Server

```bash
# Start dev server
pnpm dev

# Run tests
pnpm test

# Type check
pnpm check

# Format code
pnpm format
```

## 📁 Project Structure

```
move-and-earn/
├── client/                    # React frontend
│   ├── src/
│   │   ├── pages/            # Page components
│   │   ├── components/       # Reusable UI components
│   │   ├── contexts/         # React contexts
│   │   ├── hooks/            # Custom hooks
│   │   ├── lib/              # Utilities and helpers
│   │   ├── App.tsx           # Main app component
│   │   ├── main.tsx          # Entry point
│   │   └── index.css         # Global styles
│   └── public/               # Static assets
├── server/                    # Express backend
│   ├── routers.ts            # tRPC procedures
│   ├── db.ts                 # Database helpers
│   ├── matchScoring.ts       # AI match scoring
│   ├── features.test.ts      # Feature tests
│   └── _core/                # Framework internals
├── drizzle/                  # Database schema and migrations
├── shared/                   # Shared types and constants
├── storage/                  # S3 storage helpers
├── package.json              # Dependencies
└── README.md                 # This file
```

## 🔑 Key Pages

| Page | Route | Purpose |
|------|-------|---------|
| Home | `/` | Landing page with hero and CTAs |
| Dashboard | `/dashboard` | User dashboard with countries and applications |
| Browse Countries | `/dashboard?tab=browse` | Country browser with AI matching |
| Applications | `/dashboard?tab=applications` | View and manage applications |
| Checkout | `/checkout` | Tiered application payment selection |
| Subscribe | `/subscribe` | Subscription tier management |
| Admin Panel | `/admin` | Lead management and export |

## 💳 Stripe Integration (Pending)

To enable payment processing:

1. Create a Stripe account at https://stripe.com
2. Get your test API keys from Stripe Dashboard
3. Navigate to Settings → Payment in the Manus project UI
4. Enter your Stripe Secret Key and Publishable Key

Once configured, the application funnel will support:
- Tier selection and custom pricing
- Secure checkout via Stripe
- Payment success/failure handling
- Subscription management

## 🧪 Testing

The platform includes comprehensive test coverage:

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run specific test file
pnpm test features.test.ts
```

**Test Coverage:**
- Database operations and user profiles
- Application funnel and tier validation
- Match scoring logic
- Subscription management
- Admin features and lead management
- Data validation and error handling

## 📊 Database Schema

### Core Tables

- **users**: User accounts and authentication
- **programs**: International relocation programs
- **applications**: User applications to programs
- **subscriptions**: User subscription tiers
- **user_profiles**: Extended user profile data
- **saved_applications**: Bookmarked programs
- **leads**: Captured lead data for export

## 🎨 Design System

The platform uses a sophisticated dark gold/teal theme:

- **Primary Font**: Cormorant Garamond (serif)
- **Background**: Dark (#0a0a0a)
- **Accent**: Gold (#d4a574)
- **Secondary**: Teal (#20b2aa)
- **Text**: Light gray (#e0e0e0)

## 🔒 Security

- OAuth 2.0 authentication via Manus
- Role-based access control (admin/user)
- Protected API routes
- Secure session management
- Data validation on all inputs

## 📈 Monetization Streams

1. **Application Funnel** ($29–$1,000+): One-time application processing fees
2. **Premium Subscription** ($10–$25/month): Recurring revenue from dashboard access
3. **Lead Generation** ($20–$150/lead): Sell qualified leads to immigration consultants
4. **Document Services** ($10–$200): Upsell CV, visa, and translation services
5. **Educational Content** ($9–$49): Mini-courses and country-specific guides

## 🚀 Deployment

### Build for Production

```bash
pnpm build
```

### Deploy via Manus

1. Create a checkpoint in the Manus UI
2. Click the "Publish" button
3. Configure custom domain if desired
4. Monitor analytics in the Dashboard

## 📞 Support

For issues or questions:
- Check the FAQ section in the app
- Review the admin panel for lead management
- Contact support via the Manus platform

## 📄 License

MIT

## 🙏 Acknowledgments

Built with:
- React and TypeScript for robust frontend development
- tRPC for end-to-end type safety
- Drizzle ORM for database management
- Tailwind CSS for responsive design
- Manus for hosting and authentication

---

**Version**: 1.0.0  
**Last Updated**: April 2026  
**Status**: Production Ready (Stripe integration pending)
