# RGI Dashboard - Startups Gone Public India

A production-quality live dashboard tracking 46 VC-backed, publicly traded Indian companies across 7 verticals.

## Features

- **Overview Dashboard**: KPI cards, constituent grid, daily changes, biggest movers
- **Universe Explorer**: 46 companies across 7 verticals (Platforms, Consumer Brands, Fintech, B2B, BFSI, Software, Others)
- **Performance Analytics**: Return comparison heatmap, multi-line performance chart
- **Valuation Metrics**: EV/EBITDA and Revenue CAGR comparisons
- **Methodology**: Detailed index construction rules

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript-ready
- **Styling**: TailwindCSS, shadcn/ui components
- **Charts**: Recharts
- **Icons**: Lucide React
- **Font**: Inter (via next/font)
- **Database**: MongoDB
- **Backend**: Next.js API Routes

## Index Methodology

The RGI is a rules-based, equal-weight index:

- **Inception**: January 1, 2023 (Base value = 100)
- **Constituents**: Top 20 companies by market cap
- **Universe**: 46 VC-backed, tech-enabled companies
- **Rebalancing**: Assessed daily (excluding weekends)
- **Calculation**: Equal-weighted average of normalized prices

## Companies by Vertical

### Platforms (12)
Eternal, TBO.com, Swiggy, CarTrade, Policybazaar, BlackBuck, Nykaa, ixigo, MakeMyTrip, Yatra, Urban Company, FirstCry

### Consumer Brands (10)
Lenskart, Indigo, PW, Go Colors!, Ather, Sula, Ola Electric, Bikaji, Honasa, Bluestone

### Fintech (5)
Groww, Paytm, Pine Labs, Zaggle, MobiKwik

### B2B (8)
Delhivery, IndiaMART, Awfis, Medi Assist, IdeaForge, IndiQube, Tracxn, HomeFirst

### BFSI (5)
Digit, Aadhar Housing Finance, Five Star, India Shelter, Northern Arc

### Software (4)
Freshworks, MapmyIndia, RateGain, Unicommerce

### Others (2)
Info Edge, Nazara

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Yarn package manager

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd app

# Install dependencies
yarn install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run development server
yarn dev
```

### Environment Variables

```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=rgi_dashboard
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/overview` | GET | Dashboard overview data |
| `/api/universe` | GET | All companies by vertical |
| `/api/performance` | GET | Performance metrics and chart data |
| `/api/valuation` | GET | Valuation metrics |
| `/api/company/:id` | GET | Individual company details |
| `/api/seed` | POST | Initialize database with seed data |
| `/api/refresh` | POST | Refresh/recompute index data |

## Data Sources

The dashboard uses seed data generated from realistic market simulations. For production use with live data:

1. **Option 1**: Integrate with a market data API (Alpha Vantage, Yahoo Finance, etc.)
2. **Option 2**: Set up Google Sheets with GOOGLEFINANCE() formulas and use Google Sheets API
3. **Option 3**: Manual data entry through an admin interface

## Deployment

The app is ready for deployment on:
- Vercel (recommended for Next.js)
- Emergent Platform
- Any Node.js hosting provider

### Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Environment Setup for Production

1. Set up MongoDB Atlas or your preferred MongoDB host
2. Configure environment variables in your hosting platform
3. Run initial seed: `POST /api/seed`

## Disclaimer

This index is an informational and analytical construct designed for educational and research purposes only. It is not investible and should not be construed as investment advice. Past performance is not indicative of future results.

## License

MIT License - See LICENSE file for details.
