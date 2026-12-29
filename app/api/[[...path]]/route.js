import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { COMPANIES, VERTICALS, BENCHMARKS, INDEX_CONFIG, VALUATION_METRICS, getLogoUrl, CURRENT_PRICES, generateHistoricalPrices, generateBenchmarkHistory } from '@/lib/companies-data';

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
  const path = (await params)?.path?.join('/') || '';

  try {
    if (path === 'health') {
      return NextResponse.json({ status: 'healthy', timestamp: new Date().toISOString() }, { headers: corsHeaders });
    }

    if (path === 'overview') {
      const data = await getOverviewData();
      return NextResponse.json(data, { headers: corsHeaders });
    }

    if (path === 'universe') {
      const data = await getUniverseData();
      return NextResponse.json(data, { headers: corsHeaders });
    }

    if (path === 'performance') {
      const data = await getPerformanceData();
      return NextResponse.json(data, { headers: corsHeaders });
    }

    if (path === 'valuation') {
      return NextResponse.json({ 
        metrics: VALUATION_METRICS,
        indexName: INDEX_CONFIG.shortName,
      }, { headers: corsHeaders });
    }

    if (path.startsWith('company/')) {
      const companyId = path.replace('company/', '');
      const data = await getCompanyDetail(companyId);
      return NextResponse.json(data, { headers: corsHeaders });
    }

    if (path === 'config') {
      return NextResponse.json({ 
        index: INDEX_CONFIG,
        verticals: VERTICALS,
        benchmarks: BENCHMARKS,
      }, { headers: corsHeaders });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: corsHeaders });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders });
  }
}

export async function POST(request, { params }) {
  const path = (await params)?.path?.join('/') || '';

  try {
    if (path === 'refresh') {
      await initializeDatabase();
      return NextResponse.json({ 
        success: true, 
        message: 'Data refreshed successfully', 
        timestamp: new Date().toISOString(),
      }, { headers: corsHeaders });
    }

    if (path === 'seed') {
      await seedHistoricalData();
      return NextResponse.json({ 
        success: true, 
        message: 'Historical data seeded', 
        timestamp: new Date().toISOString(),
      }, { headers: corsHeaders });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: corsHeaders });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders });
  }
}

// Initialize database with historical data if needed
async function initializeDatabase() {
  const { db } = await connectToDatabase();
  
  // Check if we have historical data
  const priceCount = await db.collection('prices').countDocuments();
  
  if (priceCount === 0) {
    console.log('Seeding historical data...');
    await seedHistoricalData();
  }
  
  return true;
}

// Seed historical price data from Jan 2023
async function seedHistoricalData() {
  const { db } = await connectToDatabase();
  
  console.log('Clearing existing data...');
  await db.collection('prices').deleteMany({});
  await db.collection('benchmarks').deleteMany({});
  await db.collection('index_history').deleteMany({});
  
  console.log('Generating historical prices...');
  const priceHistory = generateHistoricalPrices();
  
  // Insert in batches
  const batchSize = 5000;
  for (let i = 0; i < priceHistory.length; i += batchSize) {
    const batch = priceHistory.slice(i, i + batchSize);
    await db.collection('prices').insertMany(batch);
  }
  console.log(`Inserted ${priceHistory.length} price records`);
  
  console.log('Generating benchmark history...');
  const benchmarkHistory = generateBenchmarkHistory();
  await db.collection('benchmarks').insertMany(benchmarkHistory);
  console.log(`Inserted ${benchmarkHistory.length} benchmark records`);
  
  console.log('Computing index history...');
  await computeAndStoreIndexHistory();
  
  console.log('Historical data seeded successfully');
}

// Compute and store index history from price data
async function computeAndStoreIndexHistory() {
  const { db } = await connectToDatabase();
  
  // Get all unique dates
  const dates = await db.collection('prices').distinct('date');
  dates.sort();
  
  // Get base prices (first day prices)
  const basePrices = {};
  const firstDayPrices = await db.collection('prices').find({ date: dates[0] }).toArray();
  firstDayPrices.forEach(p => {
    basePrices[p.companyId] = p.closePrice;
  });
  
  const indexHistory = [];
  
  for (const date of dates) {
    // Get prices for this date
    const dayPrices = await db.collection('prices').find({ date }).toArray();
    
    // Sort by market cap to get constituents
    const sorted = dayPrices
      .filter(p => p.marketCapCr && p.marketCapCr > 0)
      .sort((a, b) => b.marketCapCr - a.marketCapCr);
    
    const constituents = sorted.slice(0, INDEX_CONFIG.constituentsCount);
    const constituentIds = constituents.map(c => c.companyId);
    
    // Calculate index value (equal weighted)
    let sum = 0;
    let count = 0;
    
    constituents.forEach(c => {
      const basePrice = basePrices[c.companyId];
      if (basePrice && c.closePrice) {
        sum += c.closePrice / basePrice;
        count++;
      }
    });
    
    const indexValue = count >= INDEX_CONFIG.minConstituents 
      ? Math.round((INDEX_CONFIG.baseValue * sum / count) * 100) / 100
      : null;
    
    // Calculate total market caps
    const constituentsMcap = constituents.reduce((sum, c) => sum + (c.marketCapCr || 0), 0);
    const universeMcap = dayPrices.reduce((sum, c) => sum + (c.marketCapCr || 0), 0);
    
    indexHistory.push({
      date,
      indexValue,
      constituents: constituentIds,
      constituentsMcapCr: Math.round(constituentsMcap),
      universeMcapCr: Math.round(universeMcap),
      count,
    });
  }
  
  await db.collection('index_history').insertMany(indexHistory);
  console.log(`Computed ${indexHistory.length} index history records`);
}

// Get overview dashboard data
async function getOverviewData() {
  const { db } = await connectToDatabase();
  
  // Initialize if needed
  await initializeDatabase();
  
  // Get latest index data
  const latestIndex = await db.collection('index_history')
    .find({})
    .sort({ date: -1 })
    .limit(1)
    .toArray();
  
  const current = latestIndex[0] || {};
  
  // Get first index data for since inception calculation
  const firstIndex = await db.collection('index_history')
    .find({})
    .sort({ date: 1 })
    .limit(1)
    .toArray();
  
  const first = firstIndex[0] || {};
  
  // Calculate since inception return
  const sinceInceptionReturn = (current.indexValue && first.indexValue)
    ? ((current.indexValue - first.indexValue) / first.indexValue) * 100
    : null;
  
  // Get latest prices for constituent details
  const latestPrices = await db.collection('prices')
    .find({ date: current.date })
    .toArray();
  
  const priceMap = {};
  latestPrices.forEach(p => {
    priceMap[p.companyId] = p;
  });
  
  // Get previous day for movers
  const previousIndex = await db.collection('index_history')
    .find({})
    .sort({ date: -1 })
    .skip(1)
    .limit(1)
    .toArray();
  
  const prevDate = previousIndex[0]?.date;
  const prevPrices = prevDate ? await db.collection('prices').find({ date: prevDate }).toArray() : [];
  const prevPriceMap = {};
  prevPrices.forEach(p => {
    prevPriceMap[p.companyId] = p;
  });
  
  // Build constituent list with current prices
  const constituentIds = current.constituents || [];
  const constituents = constituentIds.map(id => {
    const company = COMPANIES.find(c => c.id === id);
    const price = priceMap[id];
    const prevPrice = prevPriceMap[id];
    const changePercent = (price && prevPrice) 
      ? ((price.closePrice - prevPrice.closePrice) / prevPrice.closePrice) * 100 
      : null;
    
    return {
      id,
      name: company?.name,
      legalName: company?.legalName,
      ticker: company?.ticker,
      vertical: company?.vertical,
      exchange: company?.exchange,
      logoUrl: getLogoUrl(id, company?.domain),
      price: price?.closePrice || CURRENT_PRICES[id],
      marketCapCr: price?.marketCapCr || company?.currentMcapCr,
      changePercent,
      currency: company?.exchange === 'NASDAQ' ? 'USD' : 'INR',
    };
  }).filter(Boolean);
  
  // Calculate biggest movers
  const movers = constituents
    .filter(c => c.changePercent !== null)
    .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
    .slice(0, 5);
  
  // Detect constituent changes
  const prevConstituents = previousIndex[0]?.constituents || [];
  const prevSet = new Set(prevConstituents);
  const currentSet = new Set(constituentIds);
  
  const additions = constituentIds.filter(id => !prevSet.has(id)).map(id => {
    const company = COMPANIES.find(c => c.id === id);
    return { id, name: company?.name, logoUrl: getLogoUrl(id, company?.domain) };
  });
  
  const removals = prevConstituents.filter(id => !currentSet.has(id)).map(id => {
    const company = COMPANIES.find(c => c.id === id);
    return { id, name: company?.name, logoUrl: getLogoUrl(id, company?.domain) };
  });
  
  return {
    config: INDEX_CONFIG,
    kpis: {
      constituentsCount: constituentIds.length,
      universeCount: COMPANIES.length,
      constituentsMarketCapCr: current.constituentsMcapCr,
      universeMarketCapCr: current.universeMcapCr,
      indexLevel: current.indexValue,
      sinceInceptionReturn,
    },
    constituents,
    changes: {
      additions,
      removals,
      biggestMovers: movers.map(c => ({
        id: c.id,
        name: c.name,
        ticker: c.ticker,
        vertical: c.vertical,
        logoUrl: c.logoUrl,
        change: c.changePercent,
      })),
    },
    lastUpdated: current.date,
    timestamp: new Date().toISOString(),
  };
}

// Get universe data
async function getUniverseData() {
  const { db } = await connectToDatabase();
  
  await initializeDatabase();
  
  // Get latest index for constituents
  const latestIndex = await db.collection('index_history')
    .find({})
    .sort({ date: -1 })
    .limit(1)
    .toArray();
  
  const constituentIds = new Set(latestIndex[0]?.constituents || []);
  
  // Get latest prices
  const latestDate = latestIndex[0]?.date;
  const latestPrices = await db.collection('prices')
    .find({ date: latestDate })
    .toArray();
  
  const priceMap = {};
  latestPrices.forEach(p => {
    priceMap[p.companyId] = p;
  });
  
  // Enrich companies
  const enrichedCompanies = COMPANIES.map(c => {
    const price = priceMap[c.id];
    return {
      id: c.id,
      name: c.name,
      legalName: c.legalName,
      ticker: c.ticker,
      vertical: c.vertical,
      exchange: c.exchange,
      logoUrl: getLogoUrl(c.id, c.domain),
      domain: c.domain,
      price: price?.closePrice || CURRENT_PRICES[c.id],
      marketCapCr: price?.marketCapCr || c.currentMcapCr,
      currency: c.exchange === 'NASDAQ' ? 'USD' : 'INR',
      isConstituent: constituentIds.has(c.id),
    };
  });
  
  // Group by vertical
  const byVertical = {};
  VERTICALS.forEach(v => {
    byVertical[v.id] = {
      ...v,
      companies: enrichedCompanies.filter(c => c.vertical === v.id),
    };
  });
  
  return {
    config: INDEX_CONFIG,
    companies: enrichedCompanies,
    verticals: VERTICALS,
    byVertical,
    constituentIds: [...constituentIds],
  };
}

// Get performance data
async function getPerformanceData() {
  const { db } = await connectToDatabase();
  
  await initializeDatabase();
  
  // Get index history
  const indexHistory = await db.collection('index_history')
    .find({})
    .sort({ date: 1 })
    .toArray();
  
  // Get benchmark history
  const benchmarkHistory = await db.collection('benchmarks')
    .find({})
    .sort({ date: 1 })
    .toArray();
  
  const latest = indexHistory[indexHistory.length - 1];
  const first = indexHistory[0];
  const latestBenchmark = benchmarkHistory[benchmarkHistory.length - 1];
  const firstBenchmark = benchmarkHistory[0];
  
  // Calculate returns for different periods
  const periods = ['1M', '3M', '6M', '1Y', 'Since Inception'];
  const periodDays = { '1M': 22, '3M': 66, '6M': 132, '1Y': 252, 'Since Inception': null };
  
  const getReturn = (history, key, periodKey) => {
    if (!history || history.length === 0) return null;
    const latestVal = history[history.length - 1]?.[key];
    const days = periodDays[periodKey];
    
    let refVal;
    if (days === null) {
      refVal = history[0]?.[key];
    } else {
      const refIndex = Math.max(0, history.length - days - 1);
      refVal = history[refIndex]?.[key];
    }
    
    if (!latestVal || !refVal) return null;
    return ((latestVal - refVal) / refVal) * 100;
  };
  
  const returns = {
    [INDEX_CONFIG.shortName]: {},
    'S&P 500': {},
    'NASDAQ': {},
    'NIFTY 50': {},
    'BSE Sensex': {},
  };
  
  periods.forEach(p => {
    returns[INDEX_CONFIG.shortName][p] = getReturn(indexHistory, 'indexValue', p);
    returns['S&P 500'][p] = getReturn(benchmarkHistory, 'sp500', p);
    returns['NASDAQ'][p] = getReturn(benchmarkHistory, 'nasdaq', p);
    returns['NIFTY 50'][p] = getReturn(benchmarkHistory, 'nifty50', p);
    returns['BSE Sensex'][p] = getReturn(benchmarkHistory, 'sensex', p);
  });
  
  // Build chart data (normalized to 100)
  const chartData = [];
  
  benchmarkHistory.forEach((b, i) => {
    const indexVal = indexHistory.find(h => h.date === b.date)?.indexValue;
    
    chartData.push({
      date: b.date,
      ivi: indexVal || null,
      sp500: firstBenchmark?.sp500 ? (b.sp500 / firstBenchmark.sp500) * 100 : null,
      nasdaq: firstBenchmark?.nasdaq ? (b.nasdaq / firstBenchmark.nasdaq) * 100 : null,
      nifty50: firstBenchmark?.nifty50 ? (b.nifty50 / firstBenchmark.nifty50) * 100 : null,
      sensex: firstBenchmark?.sensex ? (b.sensex / firstBenchmark.sensex) * 100 : null,
    });
  });
  
  return {
    config: INDEX_CONFIG,
    returns,
    chartData,
    periods,
    latestValues: {
      ivi: latest?.indexValue,
      sp500: latestBenchmark?.sp500,
      nasdaq: latestBenchmark?.nasdaq,
      nifty50: latestBenchmark?.nifty50,
      sensex: latestBenchmark?.sensex,
    },
  };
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
  
  // Calculate returns
  const getReturn = (days) => {
    if (priceHistory.length <= days) return null;
    const latest = priceHistory[0]?.closePrice;
    const ref = priceHistory[Math.min(days, priceHistory.length - 1)]?.closePrice;
    if (!latest || !ref) return null;
    return ((latest - ref) / ref) * 100;
  };
  
  // Check constituent status
  const latestIndex = await db.collection('index_history')
    .find({})
    .sort({ date: -1 })
    .limit(1)
    .toArray();
  
  const isConstituent = latestIndex[0]?.constituents?.includes(companyId) || false;
  
  return {
    ...company,
    logoUrl: getLogoUrl(companyId, company.domain),
    isConstituent,
    price: latestPrice?.closePrice || CURRENT_PRICES[companyId],
    marketCapCr: latestPrice?.marketCapCr || company.currentMcapCr,
    currency: company.exchange === 'NASDAQ' ? 'USD' : 'INR',
    returns: {
      '1M': getReturn(22),
      '3M': getReturn(66),
      '6M': getReturn(132),
      '1Y': getReturn(252),
    },
    priceHistory: priceHistory.slice(0, 90).reverse().map(p => ({ date: p.date, close: p.closePrice })),
  };
}
