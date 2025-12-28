import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { COMPANIES, VERTICALS, BENCHMARKS, INDEX_CONFIG, VALUATION_METRICS, getLogoUrl } from '@/lib/companies-data';
import { fetchQuote, fetchHistorical, fetchMultipleQuotes, calculateMarketCap } from '@/lib/market-data';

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

    // Get dashboard overview data with live prices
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
      return NextResponse.json({ 
        metrics: VALUATION_METRICS,
        indexName: INDEX_CONFIG.shortName,
      }, { headers: corsHeaders });
    }

    // Get company detail
    if (path.startsWith('company/')) {
      const companyId = path.replace('company/', '');
      const data = await getCompanyDetail(companyId);
      return NextResponse.json(data, { headers: corsHeaders });
    }

    // Get index configuration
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
  const path = params?.path?.join('/') || '';

  try {
    // Refresh data (manual trigger)
    if (path === 'refresh') {
      const data = await refreshAllData();
      return NextResponse.json({ 
        success: true, 
        message: 'Data refreshed successfully', 
        timestamp: new Date().toISOString(),
        ...data,
      }, { headers: corsHeaders });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: corsHeaders });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders });
  }
}

// Fetch live prices for all companies
async function fetchLivePrices() {
  const symbols = COMPANIES.map(c => c.symbol);
  const quotes = await fetchMultipleQuotes(symbols, 5);
  
  return COMPANIES.map(company => {
    const quote = quotes[company.symbol];
    const price = quote?.price || null;
    const mcap = quote?.marketCap || calculateMarketCap(price, company.sharesOutstanding, quote?.currency);
    
    return {
      ...company,
      logoUrl: getLogoUrl(company.domain),
      price,
      previousClose: quote?.previousClose || null,
      change: quote?.change || null,
      changePercent: quote?.changePercent || null,
      marketCap: mcap,
      currency: quote?.currency || (company.exchange === 'NSE' ? 'INR' : 'USD'),
      lastUpdated: quote?.timestamp || null,
      hasLiveData: !!quote,
    };
  });
}

// Get cached or fresh data
async function getCachedData(cacheKey, fetchFn, maxAgeMinutes = 60) {
  const { db } = await connectToDatabase();
  const cache = await db.collection('cache').findOne({ key: cacheKey });
  
  if (cache) {
    const age = (Date.now() - new Date(cache.timestamp).getTime()) / 1000 / 60;
    if (age < maxAgeMinutes) {
      return cache.data;
    }
  }
  
  // Fetch fresh data
  const data = await fetchFn();
  
  // Update cache
  await db.collection('cache').updateOne(
    { key: cacheKey },
    { $set: { key: cacheKey, data, timestamp: new Date().toISOString() } },
    { upsert: true }
  );
  
  return data;
}

// Get overview dashboard data
async function getOverviewData() {
  // Fetch live company data (cached for 60 minutes)
  const companies = await getCachedData('companies_live', fetchLivePrices, 60);
  
  // Calculate constituents (top 20 by market cap)
  const validCompanies = companies.filter(c => c.marketCap && c.marketCap > 0);
  const sortedByMcap = [...validCompanies].sort((a, b) => b.marketCap - a.marketCap);
  const constituents = sortedByMcap.slice(0, INDEX_CONFIG.constituentsCount);
  const constituentIds = constituents.map(c => c.id);
  
  // Calculate total market caps
  const constituentsMarketCap = constituents.reduce((sum, c) => sum + (c.marketCap || 0), 0);
  const universeMarketCap = validCompanies.reduce((sum, c) => sum + (c.marketCap || 0), 0);
  
  // Calculate index value
  const { db } = await connectToDatabase();
  let basePrices = await db.collection('base_prices').findOne({ key: 'inception' });
  
  if (!basePrices) {
    // Initialize base prices with current prices (first run)
    basePrices = { prices: {} };
    companies.forEach(c => {
      if (c.price) {
        basePrices.prices[c.id] = c.price;
      }
    });
    await db.collection('base_prices').updateOne(
      { key: 'inception' },
      { $set: { key: 'inception', prices: basePrices.prices, date: INDEX_CONFIG.inceptionDate } },
      { upsert: true }
    );
  }
  
  // Calculate index value
  let indexSum = 0;
  let indexCount = 0;
  constituents.forEach(c => {
    const basePrice = basePrices.prices?.[c.id];
    if (basePrice && c.price) {
      indexSum += c.price / basePrice;
      indexCount++;
    }
  });
  
  const indexValue = indexCount >= INDEX_CONFIG.minConstituents 
    ? Math.round((INDEX_CONFIG.baseValue * indexSum / indexCount) * 100) / 100
    : null;
  
  const sinceInceptionReturn = indexValue 
    ? Math.round((indexValue - INDEX_CONFIG.baseValue) * 100) / 100
    : null;
  
  // Get biggest movers
  const movers = constituents
    .filter(c => c.changePercent !== null)
    .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
    .slice(0, 5);
  
  // Get previous day's constituents for change detection
  const prevConstituents = await db.collection('daily_snapshots').findOne(
    {},
    { sort: { date: -1 } }
  );
  
  const prevIds = new Set(prevConstituents?.constituentIds || []);
  const currentIds = new Set(constituentIds);
  const additions = constituents.filter(c => !prevIds.has(c.id));
  const removals = (prevConstituents?.constituentIds || [])
    .filter(id => !currentIds.has(id))
    .map(id => companies.find(c => c.id === id))
    .filter(Boolean);
  
  // Save today's snapshot
  const today = new Date().toISOString().split('T')[0];
  await db.collection('daily_snapshots').updateOne(
    { date: today },
    { 
      $set: { 
        date: today, 
        constituentIds, 
        indexValue, 
        timestamp: new Date().toISOString() 
      } 
    },
    { upsert: true }
  );
  
  return {
    config: INDEX_CONFIG,
    kpis: {
      constituentsCount: constituents.length,
      universeCount: COMPANIES.length,
      constituentsMarketCap,
      universeMarketCap,
      indexLevel: indexValue,
      sinceInceptionReturn,
    },
    constituents: constituents.map(c => ({
      id: c.id,
      name: c.name,
      ticker: c.ticker,
      vertical: c.vertical,
      exchange: c.exchange,
      logoUrl: c.logoUrl,
      price: c.price,
      marketCap: c.marketCap,
      changePercent: c.changePercent,
      currency: c.currency,
    })),
    changes: {
      additions: additions.map(c => ({ id: c.id, name: c.name, logoUrl: c.logoUrl })),
      removals: removals.map(c => ({ id: c.id, name: c.name, logoUrl: c.logoUrl })),
      biggestMovers: movers.map(c => ({
        id: c.id,
        name: c.name,
        ticker: c.ticker,
        vertical: c.vertical,
        logoUrl: c.logoUrl,
        change: c.changePercent,
      })),
    },
    lastUpdated: new Date().toISOString(),
  };
}

// Get universe data
async function getUniverseData() {
  const companies = await getCachedData('companies_live', fetchLivePrices, 60);
  
  // Calculate constituents
  const validCompanies = companies.filter(c => c.marketCap && c.marketCap > 0);
  const sortedByMcap = [...validCompanies].sort((a, b) => b.marketCap - a.marketCap);
  const constituentIds = new Set(sortedByMcap.slice(0, INDEX_CONFIG.constituentsCount).map(c => c.id));
  
  // Enrich with constituent status
  const enrichedCompanies = companies.map(c => ({
    id: c.id,
    name: c.name,
    ticker: c.ticker,
    symbol: c.symbol,
    vertical: c.vertical,
    exchange: c.exchange,
    logoUrl: c.logoUrl,
    domain: c.domain,
    price: c.price,
    marketCap: c.marketCap,
    changePercent: c.changePercent,
    currency: c.currency,
    isConstituent: constituentIds.has(c.id),
    hasLiveData: c.hasLiveData,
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
  
  // Fetch benchmark quotes
  const benchmarkSymbols = Object.values(BENCHMARKS).map(b => b.symbol);
  const benchmarkQuotes = await fetchMultipleQuotes(benchmarkSymbols, 3);
  
  // Fetch historical data for benchmarks
  const historicalPromises = benchmarkSymbols.map(s => fetchHistorical(s, '2y'));
  const historicalResults = await Promise.all(historicalPromises);
  
  // Build historical map
  const historicalMap = {};
  Object.keys(BENCHMARKS).forEach((key, i) => {
    const symbol = BENCHMARKS[key].symbol;
    historicalMap[key] = historicalResults[i]?.history || [];
  });
  
  // Get index history from snapshots
  const snapshots = await db.collection('daily_snapshots')
    .find({})
    .sort({ date: 1 })
    .toArray();
  
  // Calculate returns for each benchmark
  const periods = ['1M', '3M', '6M', '1Y', 'Since Inception'];
  const periodDays = { '1M': 22, '3M': 66, '6M': 132, '1Y': 252, 'Since Inception': null };
  
  const calculateBenchmarkReturns = (history, name) => {
    if (!history || history.length === 0) return {};
    
    const latest = history[history.length - 1];
    const returns = {};
    
    periods.forEach(period => {
      const days = periodDays[period];
      let refIndex;
      
      if (days === null) {
        refIndex = 0; // Since inception
      } else {
        refIndex = Math.max(0, history.length - days - 1);
      }
      
      const ref = history[refIndex];
      if (ref && latest && ref.close && latest.close) {
        returns[period] = ((latest.close - ref.close) / ref.close) * 100;
      } else {
        returns[period] = null;
      }
    });
    
    return returns;
  };
  
  // Calculate IVI returns from snapshots
  const calculateIndexReturns = () => {
    if (snapshots.length === 0) return {};
    
    const latest = snapshots[snapshots.length - 1];
    const returns = {};
    
    periods.forEach(period => {
      const days = periodDays[period];
      let refIndex;
      
      if (days === null) {
        refIndex = 0;
      } else {
        refIndex = Math.max(0, snapshots.length - days - 1);
      }
      
      const ref = snapshots[refIndex];
      if (ref?.indexValue && latest?.indexValue) {
        returns[period] = ((latest.indexValue - ref.indexValue) / ref.indexValue) * 100;
      } else if (period === 'Since Inception' && latest?.indexValue) {
        returns[period] = latest.indexValue - INDEX_CONFIG.baseValue;
      } else {
        returns[period] = null;
      }
    });
    
    return returns;
  };
  
  const iviReturns = calculateIndexReturns();
  const sp500Returns = calculateBenchmarkReturns(historicalMap.sp500, 'S&P 500');
  const nasdaqReturns = calculateBenchmarkReturns(historicalMap.nasdaq, 'NASDAQ');
  const niftyReturns = calculateBenchmarkReturns(historicalMap.nifty50, 'NIFTY 50');
  const midcapReturns = calculateBenchmarkReturns(historicalMap.bseMidcap, 'BSE Midcap');
  
  // Build chart data (normalized to base 100)
  const chartData = [];
  const niftyHistory = historicalMap.nifty50 || [];
  
  if (niftyHistory.length > 0) {
    const baseDate = niftyHistory[0];
    const sp500Base = historicalMap.sp500?.[0]?.close;
    const nasdaqBase = historicalMap.nasdaq?.[0]?.close;
    const niftyBase = baseDate.close;
    const midcapBase = historicalMap.bseMidcap?.[0]?.close;
    
    niftyHistory.forEach((point, i) => {
      const sp500Point = historicalMap.sp500?.[i];
      const nasdaqPoint = historicalMap.nasdaq?.[i];
      const midcapPoint = historicalMap.bseMidcap?.[i];
      const snapshot = snapshots.find(s => s.date === point.date);
      
      chartData.push({
        date: point.date,
        ivi: snapshot?.indexValue || null,
        sp500: sp500Base && sp500Point ? (sp500Point.close / sp500Base) * 100 : null,
        nasdaq: nasdaqBase && nasdaqPoint ? (nasdaqPoint.close / nasdaqBase) * 100 : null,
        nifty50: niftyBase ? (point.close / niftyBase) * 100 : null,
        bseMidcap: midcapBase && midcapPoint ? (midcapPoint.close / midcapBase) * 100 : null,
      });
    });
  }
  
  return {
    config: INDEX_CONFIG,
    returns: {
      [INDEX_CONFIG.shortName]: iviReturns,
      'S&P 500': sp500Returns,
      'NASDAQ': nasdaqReturns,
      'NIFTY 50': niftyReturns,
      'BSE Midcap': midcapReturns,
    },
    chartData,
    periods,
    latestValues: {
      ivi: snapshots[snapshots.length - 1]?.indexValue || null,
      sp500: benchmarkQuotes[BENCHMARKS.sp500.symbol]?.price,
      nasdaq: benchmarkQuotes[BENCHMARKS.nasdaq.symbol]?.price,
      nifty50: benchmarkQuotes[BENCHMARKS.nifty50.symbol]?.price,
      bseMidcap: benchmarkQuotes[BENCHMARKS.bseMidcap.symbol]?.price,
    },
  };
}

// Get company detail
async function getCompanyDetail(companyId) {
  const company = COMPANIES.find(c => c.id === companyId);
  if (!company) {
    return { error: 'Company not found' };
  }
  
  // Fetch live quote
  const quote = await fetchQuote(company.symbol);
  
  // Fetch historical data
  const historical = await fetchHistorical(company.symbol, '1y');
  
  // Calculate returns
  const history = historical?.history || [];
  const calculateReturn = (days) => {
    if (history.length <= days) return null;
    const latest = history[history.length - 1];
    const ref = history[Math.max(0, history.length - days - 1)];
    if (!latest?.close || !ref?.close) return null;
    return ((latest.close - ref.close) / ref.close) * 100;
  };
  
  // Check constituent status
  const companies = await getCachedData('companies_live', fetchLivePrices, 60);
  const validCompanies = companies.filter(c => c.marketCap && c.marketCap > 0);
  const sortedByMcap = [...validCompanies].sort((a, b) => b.marketCap - a.marketCap);
  const constituentIds = new Set(sortedByMcap.slice(0, INDEX_CONFIG.constituentsCount).map(c => c.id));
  
  return {
    ...company,
    logoUrl: getLogoUrl(company.domain),
    isConstituent: constituentIds.has(company.id),
    price: quote?.price || null,
    previousClose: quote?.previousClose || null,
    change: quote?.change || null,
    changePercent: quote?.changePercent || null,
    marketCap: quote?.marketCap || calculateMarketCap(quote?.price, company.sharesOutstanding, quote?.currency),
    currency: quote?.currency || (company.exchange === 'NSE' ? 'INR' : 'USD'),
    returns: {
      '1M': calculateReturn(22),
      '3M': calculateReturn(66),
      '6M': calculateReturn(132),
      '1Y': calculateReturn(252),
    },
    priceHistory: history.slice(-90).map(h => ({ date: h.date, close: h.close })),
    lastUpdated: quote?.timestamp || null,
    hasLiveData: !!quote,
  };
}

// Refresh all data
async function refreshAllData() {
  const { db } = await connectToDatabase();
  
  // Clear cache to force refresh
  await db.collection('cache').deleteMany({});
  
  // Fetch fresh data
  const companies = await fetchLivePrices();
  
  // Update cache
  await db.collection('cache').updateOne(
    { key: 'companies_live' },
    { $set: { key: 'companies_live', data: companies, timestamp: new Date().toISOString() } },
    { upsert: true }
  );
  
  // Calculate and save daily snapshot
  const validCompanies = companies.filter(c => c.marketCap && c.marketCap > 0);
  const sortedByMcap = [...validCompanies].sort((a, b) => b.marketCap - a.marketCap);
  const constituents = sortedByMcap.slice(0, INDEX_CONFIG.constituentsCount);
  const constituentIds = constituents.map(c => c.id);
  
  // Get base prices
  let basePrices = await db.collection('base_prices').findOne({ key: 'inception' });
  
  // Calculate index value
  let indexSum = 0;
  let indexCount = 0;
  constituents.forEach(c => {
    const basePrice = basePrices?.prices?.[c.id];
    if (basePrice && c.price) {
      indexSum += c.price / basePrice;
      indexCount++;
    }
  });
  
  const indexValue = indexCount >= INDEX_CONFIG.minConstituents 
    ? Math.round((INDEX_CONFIG.baseValue * indexSum / indexCount) * 100) / 100
    : null;
  
  const today = new Date().toISOString().split('T')[0];
  await db.collection('daily_snapshots').updateOne(
    { date: today },
    { 
      $set: { 
        date: today, 
        constituentIds, 
        indexValue, 
        timestamp: new Date().toISOString() 
      } 
    },
    { upsert: true }
  );
  
  return {
    companiesUpdated: companies.filter(c => c.hasLiveData).length,
    constituentsCount: constituents.length,
    indexValue,
  };
}
