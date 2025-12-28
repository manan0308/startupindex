import { NextResponse } from 'next/server';
import { connectToDatabase, getCollection } from '@/lib/db';
import { COMPANIES, VERTICALS, generateHistoricalData, generateBenchmarkData, VALUATION_METRICS } from '@/lib/seed-data';
import { computeIndexHistory, calculateTotalMarketCap, calculatePeriodReturns, INCEPTION_DATE, BASE_VALUE } from '@/lib/index-calculator';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// Handle OPTIONS
export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

// Route handler
export async function GET(request, { params }) {
  const path = params?.path?.join('/') || '';

  try {
    // Health check
    if (path === 'health') {
      return NextResponse.json({ status: 'healthy', timestamp: new Date().toISOString() }, { headers: corsHeaders });
    }

    // Get all companies
    if (path === 'companies') {
      return NextResponse.json({ companies: COMPANIES, verticals: VERTICALS }, { headers: corsHeaders });
    }

    // Get dashboard overview data
    if (path === 'overview') {
      const data = await getOverviewData();
      return NextResponse.json(data, { headers: corsHeaders });
    }

    // Get universe data
    if (path === 'universe') {
      const data = await getUniverseData();
      return NextResponse.json(data, { headers: corsHeaders });
    }

    // Get performance data
    if (path === 'performance') {
      const data = await getPerformanceData();
      return NextResponse.json(data, { headers: corsHeaders });
    }

    // Get valuation data
    if (path === 'valuation') {
      return NextResponse.json({ metrics: VALUATION_METRICS }, { headers: corsHeaders });
    }

    // Get company detail
    if (path.startsWith('company/')) {
      const companyId = path.replace('company/', '');
      const data = await getCompanyDetail(companyId);
      return NextResponse.json(data, { headers: corsHeaders });
    }

    // Get index history for charts
    if (path === 'index-history') {
      const data = await getIndexHistory();
      return NextResponse.json(data, { headers: corsHeaders });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: corsHeaders });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders });
  }
}

export async function POST(request, { params }) {
  const path = params?.path?.join('/') || '';

  try {
    // Initialize/seed database
    if (path === 'seed') {
      await seedDatabase();
      return NextResponse.json({ success: true, message: 'Database seeded successfully' }, { headers: corsHeaders });
    }

    // Refresh data (manual trigger)
    if (path === 'refresh') {
      await refreshData();
      return NextResponse.json({ success: true, message: 'Data refreshed successfully', timestamp: new Date().toISOString() }, { headers: corsHeaders });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: corsHeaders });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders });
  }
}

// Seed database with initial data
async function seedDatabase() {
  const { db } = await connectToDatabase();
  
  // Clear existing data
  await db.collection('companies').deleteMany({});
  await db.collection('prices').deleteMany({});
  await db.collection('benchmarks').deleteMany({});
  await db.collection('index_history').deleteMany({});
  
  // Insert companies
  await db.collection('companies').insertMany(COMPANIES);
  
  // Generate and insert historical prices
  const priceData = generateHistoricalData();
  if (priceData.length > 0) {
    await db.collection('prices').insertMany(priceData);
  }
  
  // Generate and insert benchmark data
  const benchmarkData = generateBenchmarkData();
  if (benchmarkData.length > 0) {
    await db.collection('benchmarks').insertMany(benchmarkData);
  }
  
  // Compute and insert index history
  const indexHistory = computeIndexHistory(priceData);
  if (indexHistory.length > 0) {
    await db.collection('index_history').insertMany(indexHistory);
  }
  
  return true;
}

// Refresh data (recompute index)
async function refreshData() {
  const { db } = await connectToDatabase();
  
  const prices = await db.collection('prices').find({}).toArray();
  
  if (prices.length === 0) {
    // No data, need to seed first
    await seedDatabase();
    return;
  }
  
  // Recompute index history
  const indexHistory = computeIndexHistory(prices);
  
  await db.collection('index_history').deleteMany({});
  if (indexHistory.length > 0) {
    await db.collection('index_history').insertMany(indexHistory);
  }
}

// Get overview dashboard data
async function getOverviewData() {
  const { db } = await connectToDatabase();
  
  // Check if data exists, if not seed it
  const priceCount = await db.collection('prices').countDocuments();
  if (priceCount === 0) {
    await seedDatabase();
  }
  
  // Get latest index data
  const latestIndex = await db.collection('index_history')
    .find({ valid: true })
    .sort({ date: -1 })
    .limit(1)
    .toArray();
  
  // Get yesterday's index for comparison
  const previousIndex = await db.collection('index_history')
    .find({ valid: true })
    .sort({ date: -1 })
    .skip(1)
    .limit(1)
    .toArray();
  
  const current = latestIndex[0] || {};
  const previous = previousIndex[0] || {};
  
  // Get latest prices for market cap calculation
  const latestDate = current.date;
  const latestPrices = await db.collection('prices')
    .find({ date: latestDate })
    .toArray();
  
  // Calculate market caps
  const constituentIds = current.constituents || [];
  const constituentsMarketCap = calculateTotalMarketCap(latestPrices, constituentIds);
  const universeMarketCap = calculateTotalMarketCap(latestPrices);
  
  // Get all index history for return calculations
  const allHistory = await db.collection('index_history')
    .find({ valid: true })
    .sort({ date: 1 })
    .toArray();
  
  // Calculate since inception return directly
  const firstIndexEntry = allHistory[0];
  const sinceInceptionReturn = (firstIndexEntry && current.indexValue && firstIndexEntry.indexValue) 
    ? ((current.indexValue - firstIndexEntry.indexValue) / firstIndexEntry.indexValue) * 100 
    : null;
  
  // Get constituent company details
  const constituentCompanies = COMPANIES.filter(c => constituentIds.includes(c.id));
  
  // Calculate changes from yesterday
  const additions = current.additions || [];
  const removals = current.removals || [];
  
  // Get biggest movers (by price change)
  const previousDayPrices = await db.collection('prices')
    .find({ date: previous.date })
    .toArray();
  
  const movers = calculateBiggestMovers(latestPrices, previousDayPrices, constituentIds);
  
  return {
    kpis: {
      constituentsCount: constituentIds.length,
      universeCount: COMPANIES.length,
      constituentsMarketCap,
      universeMarketCap,
      indexLevel: current.indexValue,
      sinceInceptionReturn: returns['Since Inception'],
    },
    constituents: constituentCompanies,
    changes: {
      additions: COMPANIES.filter(c => additions.includes(c.id)),
      removals: COMPANIES.filter(c => removals.includes(c.id)),
      biggestMovers: movers,
    },
    lastUpdated: latestDate,
    timestamp: new Date().toISOString(),
  };
}

// Get universe data
async function getUniverseData() {
  const { db } = await connectToDatabase();
  
  // Get latest index to know constituents
  const latestIndex = await db.collection('index_history')
    .find({ valid: true })
    .sort({ date: -1 })
    .limit(1)
    .toArray();
  
  const constituentIds = new Set(latestIndex[0]?.constituents || []);
  const latestDate = latestIndex[0]?.date;
  
  // Get latest prices
  const latestPrices = await db.collection('prices')
    .find({ date: latestDate })
    .toArray();
  
  const priceMap = {};
  latestPrices.forEach(p => {
    priceMap[p.companyId] = p;
  });
  
  // Enrich companies with price data and constituent status
  const enrichedCompanies = COMPANIES.map(company => ({
    ...company,
    isConstituent: constituentIds.has(company.id),
    latestPrice: priceMap[company.id]?.closePrice || null,
    marketCap: priceMap[company.id]?.marketCap || null,
    currency: priceMap[company.id]?.currency || 'INR',
  }));
  
  // Group by vertical
  const byVertical = {};
  VERTICALS.forEach(v => {
    byVertical[v.id] = {
      ...v,
      companies: enrichedCompanies.filter(c => c.vertical === v.id),
    };
  });
  
  return {
    companies: enrichedCompanies,
    verticals: VERTICALS,
    byVertical,
    constituentIds: [...constituentIds],
  };
}

// Get performance data
async function getPerformanceData() {
  const { db } = await connectToDatabase();
  
  // Get index history
  const indexHistory = await db.collection('index_history')
    .find({ valid: true })
    .sort({ date: 1 })
    .toArray();
  
  // Get benchmark history
  const benchmarkHistory = await db.collection('benchmarks')
    .find({})
    .sort({ date: 1 })
    .toArray();
  
  const latestIndex = indexHistory[indexHistory.length - 1];
  const latestBenchmark = benchmarkHistory[benchmarkHistory.length - 1];
  const firstIndex = indexHistory[0];
  const firstBenchmark = benchmarkHistory[0];
  
  // Calculate returns for all indices
  const periods = ['1M', '3M', '6M', '1Y', 'Since Inception'];
  const periodDays = { '1M': 30, '3M': 90, '6M': 180, '1Y': 365, 'Since Inception': null };
  
  const calculateReturns = (history, valueKey, latestValue, latestDate, firstValue) => {
    const returns = {};
    periods.forEach(period => {
      const days = periodDays[period];
      
      if (period === 'Since Inception') {
        // Use the first available value for since inception
        if (firstValue && latestValue) {
          returns[period] = ((latestValue - firstValue) / firstValue) * 100;
        } else {
          returns[period] = null;
        }
      } else {
        const d = new Date(latestDate);
        d.setDate(d.getDate() - days);
        const targetDate = d.toISOString().split('T')[0];
        
        const historical = history.filter(h => h.date <= targetDate).pop();
        const historicalValue = historical ? (valueKey === 'indexValue' ? historical.indexValue : historical[valueKey]) : null;
        
        if (historicalValue && latestValue) {
          returns[period] = ((latestValue - historicalValue) / historicalValue) * 100;
        } else {
          returns[period] = null;
        }
      }
    });
    return returns;
  };
  
  const rgiReturns = calculateReturns(indexHistory, 'indexValue', latestIndex?.indexValue, latestIndex?.date, firstIndex?.indexValue);
  const sp500Returns = calculateReturns(benchmarkHistory, 'sp500', latestBenchmark?.sp500, latestBenchmark?.date, firstBenchmark?.sp500);
  const nasdaqReturns = calculateReturns(benchmarkHistory, 'nasdaq', latestBenchmark?.nasdaq, latestBenchmark?.date, firstBenchmark?.nasdaq);
  const niftyReturns = calculateReturns(benchmarkHistory, 'nifty50', latestBenchmark?.nifty50, latestBenchmark?.date, firstBenchmark?.nifty50);
  const midcapReturns = calculateReturns(benchmarkHistory, 'bseMidcap', latestBenchmark?.bseMidcap, latestBenchmark?.date, firstBenchmark?.bseMidcap);
  
  // Prepare chart data (combined series)
  const chartData = [];
  const indexMap = {};
  indexHistory.forEach(h => {
    indexMap[h.date] = h.indexValue;
  });
  
  // Normalize all to base 100
  const firstBenchmark = benchmarkHistory[0];
  const firstIndex = indexHistory[0];
  
  benchmarkHistory.forEach(b => {
    chartData.push({
      date: b.date,
      rgi: indexMap[b.date] || null,
      sp500: firstBenchmark ? (b.sp500 / firstBenchmark.sp500) * 100 : null,
      nasdaq: firstBenchmark ? (b.nasdaq / firstBenchmark.nasdaq) * 100 : null,
      nifty50: firstBenchmark ? (b.nifty50 / firstBenchmark.nifty50) * 100 : null,
      bseMidcap: firstBenchmark ? (b.bseMidcap / firstBenchmark.bseMidcap) * 100 : null,
    });
  });
  
  return {
    returns: {
      'RGI': rgiReturns,
      'S&P 500': sp500Returns,
      'NASDAQ': nasdaqReturns,
      'NIFTY 50': niftyReturns,
      'BSE Midcap': midcapReturns,
    },
    chartData,
    periods,
    latestValues: {
      rgi: latestIndex?.indexValue,
      sp500: latestBenchmark?.sp500,
      nasdaq: latestBenchmark?.nasdaq,
      nifty50: latestBenchmark?.nifty50,
      bseMidcap: latestBenchmark?.bseMidcap,
    },
  };
}

// Get index history for charts
async function getIndexHistory() {
  const { db } = await connectToDatabase();
  
  const indexHistory = await db.collection('index_history')
    .find({ valid: true })
    .sort({ date: 1 })
    .toArray();
  
  const benchmarkHistory = await db.collection('benchmarks')
    .find({})
    .sort({ date: 1 })
    .toArray();
  
  return { indexHistory, benchmarkHistory };
}

// Get company detail
async function getCompanyDetail(companyId) {
  const { db } = await connectToDatabase();
  
  const company = COMPANIES.find(c => c.id === companyId);
  if (!company) {
    return { error: 'Company not found' };
  }
  
  // Get price history
  const priceHistory = await db.collection('prices')
    .find({ companyId })
    .sort({ date: -1 })
    .limit(365)
    .toArray();
  
  const latestPrice = priceHistory[0];
  
  // Get constituent status
  const latestIndex = await db.collection('index_history')
    .find({ valid: true })
    .sort({ date: -1 })
    .limit(1)
    .toArray();
  
  const isConstituent = latestIndex[0]?.constituents?.includes(companyId) || false;
  
  // Calculate returns
  const calculateReturn = (days) => {
    if (priceHistory.length <= days) return null;
    const current = priceHistory[0]?.closePrice;
    const historical = priceHistory[Math.min(days, priceHistory.length - 1)]?.closePrice;
    if (!current || !historical) return null;
    return ((current - historical) / historical) * 100;
  };
  
  return {
    ...company,
    isConstituent,
    latestPrice: latestPrice?.closePrice,
    marketCap: latestPrice?.marketCap,
    currency: latestPrice?.currency || 'INR',
    returns: {
      '1M': calculateReturn(22),
      '3M': calculateReturn(66),
      '6M': calculateReturn(132),
      '1Y': calculateReturn(252),
    },
    priceHistory: priceHistory.slice(0, 90).reverse(),
  };
}

// Calculate biggest movers
function calculateBiggestMovers(latestPrices, previousPrices, constituentIds) {
  const previousMap = {};
  previousPrices.forEach(p => {
    previousMap[p.companyId] = p.closePrice;
  });
  
  const movers = latestPrices
    .filter(p => constituentIds.includes(p.companyId) && previousMap[p.companyId])
    .map(p => {
      const prevPrice = previousMap[p.companyId];
      const change = ((p.closePrice - prevPrice) / prevPrice) * 100;
      const company = COMPANIES.find(c => c.id === p.companyId);
      return {
        ...company,
        change,
        latestPrice: p.closePrice,
        previousPrice: prevPrice,
      };
    })
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 5);
  
  return movers;
}
