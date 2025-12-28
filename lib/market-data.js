// Yahoo Finance data fetcher for live market data
// Uses unofficial Yahoo Finance API endpoints

import { COMPANIES, BENCHMARKS, INDEX_CONFIG } from './companies-data';

const YAHOO_BASE_URL = 'https://query1.finance.yahoo.com/v8/finance/chart';

/**
 * Fetch current quote for a single symbol
 */
export async function fetchQuote(symbol) {
  try {
    const url = `${YAHOO_BASE_URL}/${encodeURIComponent(symbol)}?interval=1d&range=1d`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      next: { revalidate: 3600 }, // Cache for 1 hour
    });
    
    if (!response.ok) {
      console.warn(`Failed to fetch ${symbol}: ${response.status}`);
      return null;
    }
    
    const data = await response.json();
    const result = data.chart?.result?.[0];
    
    if (!result) {
      console.warn(`No data for ${symbol}`);
      return null;
    }
    
    const meta = result.meta;
    const price = meta.regularMarketPrice || meta.previousClose;
    const previousClose = meta.chartPreviousClose || meta.previousClose;
    
    return {
      symbol,
      price,
      previousClose,
      change: price - previousClose,
      changePercent: ((price - previousClose) / previousClose) * 100,
      currency: meta.currency,
      marketCap: meta.marketCap || null,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error(`Error fetching ${symbol}:`, error.message);
    return null;
  }
}

/**
 * Fetch historical data for a symbol
 */
export async function fetchHistorical(symbol, range = '2y') {
  try {
    const url = `${YAHOO_BASE_URL}/${encodeURIComponent(symbol)}?interval=1d&range=${range}`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      next: { revalidate: 86400 }, // Cache for 24 hours
    });
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    const result = data.chart?.result?.[0];
    
    if (!result) {
      return null;
    }
    
    const timestamps = result.timestamp || [];
    const quotes = result.indicators?.quote?.[0] || {};
    const adjClose = result.indicators?.adjclose?.[0]?.adjclose || quotes.close || [];
    
    const history = timestamps.map((ts, i) => ({
      date: new Date(ts * 1000).toISOString().split('T')[0],
      close: adjClose[i] || quotes.close?.[i],
      volume: quotes.volume?.[i],
    })).filter(d => d.close !== null && d.close !== undefined);
    
    return {
      symbol,
      currency: result.meta?.currency,
      history,
    };
  } catch (error) {
    console.error(`Error fetching historical for ${symbol}:`, error.message);
    return null;
  }
}

/**
 * Fetch quotes for multiple symbols in batches
 */
export async function fetchMultipleQuotes(symbols, batchSize = 5) {
  const results = {};
  
  // Process in batches to avoid rate limiting
  for (let i = 0; i < symbols.length; i += batchSize) {
    const batch = symbols.slice(i, i + batchSize);
    const promises = batch.map(symbol => fetchQuote(symbol));
    const batchResults = await Promise.all(promises);
    
    batchResults.forEach((result, index) => {
      if (result) {
        results[batch[index]] = result;
      }
    });
    
    // Small delay between batches
    if (i + batchSize < symbols.length) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  
  return results;
}

/**
 * Fetch all company quotes
 */
export async function fetchAllCompanyQuotes() {
  const symbols = COMPANIES.map(c => c.symbol);
  return fetchMultipleQuotes(symbols);
}

/**
 * Fetch benchmark quotes
 */
export async function fetchBenchmarkQuotes() {
  const symbols = Object.values(BENCHMARKS).map(b => b.symbol);
  return fetchMultipleQuotes(symbols);
}

/**
 * Calculate market cap from price and shares outstanding
 */
export function calculateMarketCap(price, sharesOutstanding, currency) {
  if (!price || !sharesOutstanding) return null;
  let mcap = price * sharesOutstanding;
  
  // Convert USD to INR for comparison (approximate rate)
  if (currency === 'USD') {
    mcap = mcap * 83.5;
  }
  
  return mcap;
}

/**
 * Get company data enriched with live prices
 */
export async function getEnrichedCompanyData() {
  const quotes = await fetchAllCompanyQuotes();
  
  return COMPANIES.map(company => {
    const quote = quotes[company.symbol];
    const price = quote?.price || null;
    const marketCap = quote?.marketCap || calculateMarketCap(price, company.sharesOutstanding, quote?.currency);
    
    return {
      ...company,
      price,
      previousClose: quote?.previousClose || null,
      change: quote?.change || null,
      changePercent: quote?.changePercent || null,
      marketCap,
      currency: quote?.currency || (company.exchange === 'NSE' ? 'INR' : 'USD'),
      lastUpdated: quote?.timestamp || null,
      hasLiveData: !!quote,
    };
  });
}

/**
 * Calculate index constituents (top 20 by market cap)
 */
export function calculateConstituents(companies) {
  const withMarketCap = companies.filter(c => c.marketCap && c.marketCap > 0);
  const sorted = [...withMarketCap].sort((a, b) => b.marketCap - a.marketCap);
  return sorted.slice(0, INDEX_CONFIG.constituentsCount);
}

/**
 * Calculate index value from constituents
 * Uses equal-weight methodology: Index = BaseValue * Average(Price_today / Price_base)
 */
export function calculateIndexValue(constituents, basePrices) {
  if (constituents.length < INDEX_CONFIG.minConstituents) {
    return { value: null, valid: false, reason: 'Insufficient constituents' };
  }
  
  let sum = 0;
  let count = 0;
  
  constituents.forEach(company => {
    const basePrice = basePrices[company.id];
    if (basePrice && company.price) {
      const normalized = company.price / basePrice;
      sum += normalized;
      count++;
    }
  });
  
  if (count < INDEX_CONFIG.minConstituents) {
    return { value: null, valid: false, reason: 'Insufficient price data' };
  }
  
  const indexValue = INDEX_CONFIG.baseValue * (sum / count);
  return {
    value: Math.round(indexValue * 100) / 100,
    valid: true,
    constituentCount: count,
  };
}
