// RGI Index Calculator
// Rules-based equal-weight index tracking listed VC-backed, tech-enabled companies

import { COMPANIES } from './seed-data';

// Index inception date and base value
export const INCEPTION_DATE = '2023-01-01';
export const BASE_VALUE = 100;
export const MIN_CONSTITUENTS = 16;
export const TARGET_CONSTITUENTS = 20;

/**
 * Calculate the top 20 constituents by market cap for a given date
 */
export function calculateConstituents(pricesOnDate, allPrices) {
  // Filter companies with valid market cap data
  const validCompanies = pricesOnDate.filter(p => p.marketCap && p.marketCap > 0);
  
  // Sort by market cap descending
  const sorted = [...validCompanies].sort((a, b) => b.marketCap - a.marketCap);
  
  // Take top 20
  return sorted.slice(0, TARGET_CONSTITUENTS);
}

/**
 * Get base prices (first available price for each company after inception)
 */
export function getBasePrices(allPrices) {
  const basePrices = {};
  
  COMPANIES.forEach(company => {
    const companyPrices = allPrices
      .filter(p => p.companyId === company.id && p.date >= INCEPTION_DATE)
      .sort((a, b) => a.date.localeCompare(b.date));
    
    if (companyPrices.length > 0) {
      basePrices[company.id] = companyPrices[0].closePrice;
    }
  });
  
  return basePrices;
}

/**
 * Calculate index value for a specific date
 * Index = 100 * average(price_today / price_base) for each constituent
 */
export function calculateIndexValue(constituents, basePrices) {
  if (constituents.length < MIN_CONSTITUENTS) {
    return { value: null, valid: false, reason: 'Insufficient constituents' };
  }
  
  let sum = 0;
  let count = 0;
  
  constituents.forEach(constituent => {
    const basePrice = basePrices[constituent.companyId];
    if (basePrice && constituent.closePrice) {
      const normalized = constituent.closePrice / basePrice;
      sum += normalized;
      count++;
    }
  });
  
  if (count < MIN_CONSTITUENTS) {
    return { value: null, valid: false, reason: 'Insufficient price data' };
  }
  
  const indexValue = BASE_VALUE * (sum / count);
  return {
    value: Math.round(indexValue * 100) / 100,
    valid: true,
    constituentCount: count,
  };
}

/**
 * Calculate return between two values
 */
export function calculateReturn(current, previous) {
  if (!previous || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

/**
 * Calculate returns for different periods
 */
export function calculatePeriodReturns(indexHistory, currentValue, currentDate) {
  if (!currentDate || !currentValue) {
    return {
      '1M': null,
      '3M': null,
      '6M': null,
      '1Y': null,
      'Since Inception': null,
    };
  }
  
  const current = new Date(currentDate);
  if (isNaN(current.getTime())) {
    return {
      '1M': null,
      '3M': null,
      '6M': null,
      '1Y': null,
      'Since Inception': null,
    };
  }
  
  const periods = {
    '1M': 30,
    '3M': 90,
    '6M': 180,
    '1Y': 365,
    'Since Inception': null, // Special case
  };
  
  const returns = {};
  
  Object.entries(periods).forEach(([period, days]) => {
    let targetDate;
    if (days === null) {
      targetDate = INCEPTION_DATE;
    } else {
      const target = new Date(current);
      target.setDate(target.getDate() - days);
      targetDate = target.toISOString().split('T')[0];
    }
    
    // Find closest date in history
    const historicalValue = findClosestValue(indexHistory, targetDate);
    
    if (historicalValue) {
      returns[period] = calculateReturn(currentValue, historicalValue);
    } else {
      returns[period] = null;
    }
  });
  
  return returns;
}

/**
 * Find the closest index value to a target date
 */
function findClosestValue(indexHistory, targetDate) {
  const sorted = [...indexHistory]
    .filter(h => h.date <= targetDate && h.indexValue !== null)
    .sort((a, b) => b.date.localeCompare(a.date));
  
  return sorted.length > 0 ? sorted[0].indexValue : null;
}

/**
 * Compute full index history from price data
 */
export function computeIndexHistory(allPrices) {
  // Get all unique dates
  const dates = [...new Set(allPrices.map(p => p.date))].sort();
  
  // Get base prices
  const basePrices = getBasePrices(allPrices);
  
  const history = [];
  let previousConstituents = [];
  
  dates.forEach(date => {
    const pricesOnDate = allPrices.filter(p => p.date === date);
    const constituents = calculateConstituents(pricesOnDate, allPrices);
    const indexResult = calculateIndexValue(constituents, basePrices);
    
    // Calculate changes from previous day
    const currentIds = new Set(constituents.map(c => c.companyId));
    const previousIds = new Set(previousConstituents.map(c => c.companyId));
    
    const additions = [...currentIds].filter(id => !previousIds.has(id));
    const removals = [...previousIds].filter(id => !currentIds.has(id));
    
    history.push({
      date,
      indexValue: indexResult.value,
      valid: indexResult.valid,
      constituentCount: indexResult.constituentCount || 0,
      constituents: constituents.map(c => c.companyId),
      additions,
      removals,
      warning: indexResult.reason || null,
    });
    
    previousConstituents = constituents;
  });
  
  return history;
}

/**
 * Get total market cap of given companies
 */
export function calculateTotalMarketCap(pricesOnDate, companyIds = null) {
  let filtered = pricesOnDate;
  if (companyIds) {
    const idSet = new Set(companyIds);
    filtered = pricesOnDate.filter(p => idSet.has(p.companyId));
  }
  
  const totalINR = filtered
    .filter(p => p.currency === 'INR')
    .reduce((sum, p) => sum + (p.marketCap || 0), 0);
  
  const totalUSD = filtered
    .filter(p => p.currency === 'USD')
    .reduce((sum, p) => sum + (p.marketCap || 0), 0);
  
  // Convert USD to INR (approximate rate)
  const usdToInr = 83.5;
  return totalINR + (totalUSD * usdToInr);
}
