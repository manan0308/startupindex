# India Ventures Index (IVI) Dashboard

A production-quality live dashboard tracking 46 VC-backed, publicly traded Indian companies across 7 verticals.

![Dashboard Preview](https://img.shields.io/badge/Live%20Data-Yahoo%20Finance-blue)
![Dark Mode](https://img.shields.io/badge/Dark%20Mode-Supported-green)

## Features

- **Live Market Data**: Real-time prices from Yahoo Finance API
- **Dark Mode**: Full dark/light theme support
- **Company Logos**: Auto-fetched from Clearbit
- **5 Dashboard Pages**: Overview, Universe, Performance, Valuation, Methodology
- **Index Calculation**: Equal-weighted, computed live from market data
- **Responsive Design**: Works on desktop, tablet, and mobile

## Tech Stack

- **Frontend**: Next.js 14, React 18, TailwindCSS, shadcn/ui
- **Charts**: Recharts
- **Icons**: Lucide React
- **Theme**: next-themes
- **Data**: Yahoo Finance API
- **Database**: MongoDB (for caching and snapshots)
- **Font**: Inter (via next/font)

## Index Methodology

The India Ventures Index (IVI) is a rules-based, equal-weight index:

- **Inception**: January 2, 2023 (Base value = 100)
- **Constituents**: Top 20 companies by market cap
- **Universe**: 46 VC-backed, tech-enabled companies
- **Rebalancing**: Assessed daily (excluding weekends)
- **Calculation**: Equal-weighted average of normalized prices

```
Index = 100 × Average(Price_today / Price_base) for each constituent
```

## Companies by Vertical (46 total)

### Platforms (12)
Zomato, TBO Tek, Swiggy, CarTrade, PB Fintech, Zinka, Nykaa, ixigo, MakeMyTrip, Yatra, Urban Company, FirstCry

### Consumer Brands (10)
Lenskart, IndiGo, Physics Wallah, Go Fashion, Ather Energy, Sula Vineyards, Ola Electric, Bikaji Foods, Honasa, Bluestone

### Fintech (5)
Groww, Paytm, Pine Labs, Zaggle, MobiKwik

### B2B (8)
Delhivery, IndiaMART, Awfis, Medi Assist, ideaForge, IndiQube, Tracxn, Home First Finance

### BFSI (5)
Go Digit, Aadhar Housing, Five Star Finance, India Shelter, Northern Arc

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
DB_NAME=india_ventures_index
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/overview` | GET | Dashboard overview with live prices |
| `/api/universe` | GET | All 46 companies by vertical |
| `/api/performance` | GET | Performance metrics vs benchmarks |
| `/api/valuation` | GET | Valuation comparisons |
| `/api/company/:id` | GET | Individual company details |
| `/api/refresh` | POST | Force refresh all data |
| `/api/config` | GET | Index configuration |

## Data Flow

1. **Live Prices**: Fetched from Yahoo Finance API
2. **Caching**: Prices cached in MongoDB for 60 minutes
3. **Index Calculation**: Computed from current constituent prices
4. **Daily Snapshots**: Stored for historical tracking
5. **Benchmarks**: S&P 500, NASDAQ, NIFTY 50, BSE Midcap

## Dark Mode

The dashboard supports system preference detection and manual toggle:
- Light mode (default for light system preference)
- Dark mode (default for dark system preference)
- Toggle available in header

## Deployment

### Emergent Platform

Already configured for Emergent deployment. Simply push to deploy.

### Vercel

```bash
npm i -g vercel
vercel
```

### Environment Setup

1. Set up MongoDB Atlas or local MongoDB
2. Configure environment variables
3. Data auto-initializes on first request

## Rate Limits

Yahoo Finance API has rate limits. The dashboard:
- Caches data for 60 minutes
- Batches requests (5 at a time)
- Includes delays between batches
- Handles failures gracefully

## Disclaimer

This index is an informational and analytical construct designed for educational and research purposes only. It is not investible and should not be construed as investment advice. Past performance is not indicative of future results.

## License

MIT License
