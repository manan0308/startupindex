// Complete seed data for 46 VC-backed publicly traded companies
// Classified into 7 verticals as specified

import { v4 as uuidv4 } from 'uuid';

// Generate consistent UUIDs for companies
const generateId = (name) => {
  // Use a simple hash-based approach for consistent IDs
  const companies = {
    // Platforms (12)
    'Eternal': 'c001-plat-eter-0001',
    'TBO.com': 'c002-plat-tbo0-0002',
    'Swiggy': 'c003-plat-swig-0003',
    'CarTrade': 'c004-plat-cart-0004',
    'Policybazaar': 'c005-plat-poli-0005',
    'BlackBuck': 'c006-plat-blac-0006',
    'Nykaa': 'c007-plat-nyka-0007',
    'ixigo': 'c008-plat-ixig-0008',
    'MakeMyTrip': 'c009-plat-mmt0-0009',
    'Yatra': 'c010-plat-yatr-0010',
    'Urban Company': 'c011-plat-urba-0011',
    'FirstCry': 'c012-plat-firs-0012',
    // Consumer Brands (10)
    'Lenskart': 'c013-cons-lens-0013',
    'Indigo': 'c014-cons-indi-0014',
    'PW': 'c015-cons-pw00-0015',
    'Go Colors!': 'c016-cons-goco-0016',
    'Ather': 'c017-cons-athe-0017',
    'Sula': 'c018-cons-sula-0018',
    'Ola Electric': 'c019-cons-olaE-0019',
    'Bikaji': 'c020-cons-bika-0020',
    'Honasa': 'c021-cons-hona-0021',
    'Bluestone': 'c022-cons-blue-0022',
    // Fintech (5)
    'Groww': 'c023-fint-grow-0023',
    'Paytm': 'c024-fint-payt-0024',
    'Pine Labs': 'c025-fint-pine-0025',
    'Zaggle': 'c026-fint-zagg-0026',
    'MobiKwik': 'c027-fint-mobi-0027',
    // B2B (8)
    'Delhivery': 'c028-b2b0-delh-0028',
    'IndiaMART': 'c029-b2b0-indi-0029',
    'Awfis': 'c030-b2b0-awfi-0030',
    'Medi Assist': 'c031-b2b0-medi-0031',
    'IdeaForge': 'c032-b2b0-idea-0032',
    'IndiQube': 'c033-b2b0-indi-0033',
    'Tracxn': 'c034-b2b0-trax-0034',
    'HomeFirst': 'c035-b2b0-home-0035',
    // BFSI (5)
    'Digit': 'c036-bfsi-digi-0036',
    'Aadhar Housing Finance': 'c037-bfsi-aadh-0037',
    'Five Star': 'c038-bfsi-five-0038',
    'India Shelter': 'c039-bfsi-inds-0039',
    'Northern Arc': 'c040-bfsi-nort-0040',
    // Software (4)
    'Freshworks': 'c041-soft-fres-0041',
    'MapmyIndia': 'c042-soft-mapm-0042',
    'RateGain': 'c043-soft-rate-0043',
    'Unicommerce': 'c044-soft-unic-0044',
    // Others (2)
    'Info Edge': 'c045-othr-info-0045',
    'Nazara': 'c046-othr-naza-0046',
  };
  return companies[name] || uuidv4();
};

export const VERTICALS = [
  { id: 'platforms', name: 'Platforms', color: '#3B82F6' },
  { id: 'consumer_brands', name: 'Consumer Brands', color: '#8B5CF6' },
  { id: 'fintech', name: 'Fintech', color: '#10B981' },
  { id: 'b2b', name: 'B2B', color: '#F59E0B' },
  { id: 'bfsi', name: 'BFSI', color: '#EF4444' },
  { id: 'software', name: 'Software', color: '#06B6D4' },
  { id: 'others', name: 'Others', color: '#6B7280' },
];

export const COMPANIES = [
  // Platforms (12 companies)
  { id: generateId('Eternal'), name: 'Eternal', ticker: 'ETERNAL', vertical: 'platforms', exchange: 'NSE', sharesOutstanding: 589000000 },
  { id: generateId('TBO.com'), name: 'TBO.com', ticker: 'TBOTCOM', vertical: 'platforms', exchange: 'NSE', sharesOutstanding: 45000000 },
  { id: generateId('Swiggy'), name: 'Swiggy', ticker: 'SWIGGY', vertical: 'platforms', exchange: 'NSE', sharesOutstanding: 2200000000 },
  { id: generateId('CarTrade'), name: 'CarTrade', ticker: 'CARTRADE', vertical: 'platforms', exchange: 'NSE', sharesOutstanding: 47000000 },
  { id: generateId('Policybazaar'), name: 'Policybazaar', ticker: 'POLICYBZR', vertical: 'platforms', exchange: 'NSE', sharesOutstanding: 450000000 },
  { id: generateId('BlackBuck'), name: 'BlackBuck', ticker: 'BLACKBUCK', vertical: 'platforms', exchange: 'NSE', sharesOutstanding: 380000000 },
  { id: generateId('Nykaa'), name: 'Nykaa', ticker: 'NYKAA', vertical: 'platforms', exchange: 'NSE', sharesOutstanding: 2850000000 },
  { id: generateId('ixigo'), name: 'ixigo', ticker: 'IXIGO', vertical: 'platforms', exchange: 'NSE', sharesOutstanding: 380000000 },
  { id: generateId('MakeMyTrip'), name: 'MakeMyTrip', ticker: 'MMYT', vertical: 'platforms', exchange: 'NASDAQ', sharesOutstanding: 110000000 },
  { id: generateId('Yatra'), name: 'Yatra', ticker: 'YTRA', vertical: 'platforms', exchange: 'NASDAQ', sharesOutstanding: 55000000 },
  { id: generateId('Urban Company'), name: 'Urban Company', ticker: 'URBANCOMP', vertical: 'platforms', exchange: 'NSE', sharesOutstanding: 62000000 },
  { id: generateId('FirstCry'), name: 'FirstCry', ticker: 'FIRSTCRY', vertical: 'platforms', exchange: 'NSE', sharesOutstanding: 520000000 },
  
  // Consumer Brands (10 companies)
  { id: generateId('Lenskart'), name: 'Lenskart', ticker: 'LENSKART', vertical: 'consumer_brands', exchange: 'NSE', sharesOutstanding: 280000000 },
  { id: generateId('Indigo'), name: 'Indigo', ticker: 'INDIGO', vertical: 'consumer_brands', exchange: 'NSE', sharesOutstanding: 385000000 },
  { id: generateId('PW'), name: 'PW', ticker: 'PWPHYSICS', vertical: 'consumer_brands', exchange: 'NSE', sharesOutstanding: 145000000 },
  { id: generateId('Go Colors!'), name: 'Go Colors!', ticker: 'GOCOLORS', vertical: 'consumer_brands', exchange: 'NSE', sharesOutstanding: 54000000 },
  { id: generateId('Ather'), name: 'Ather', ticker: 'ATHERENR', vertical: 'consumer_brands', exchange: 'NSE', sharesOutstanding: 290000000 },
  { id: generateId('Sula'), name: 'Sula', ticker: 'SULA', vertical: 'consumer_brands', exchange: 'NSE', sharesOutstanding: 84000000 },
  { id: generateId('Ola Electric'), name: 'Ola Electric', ticker: 'OLAELEC', vertical: 'consumer_brands', exchange: 'NSE', sharesOutstanding: 4400000000 },
  { id: generateId('Bikaji'), name: 'Bikaji', ticker: 'BIKAJI', vertical: 'consumer_brands', exchange: 'NSE', sharesOutstanding: 250000000 },
  { id: generateId('Honasa'), name: 'Honasa', ticker: 'HONASA', vertical: 'consumer_brands', exchange: 'NSE', sharesOutstanding: 324000000 },
  { id: generateId('Bluestone'), name: 'Bluestone', ticker: 'BLUESTONE', vertical: 'consumer_brands', exchange: 'NSE', sharesOutstanding: 110000000 },
  
  // Fintech (5 companies)
  { id: generateId('Groww'), name: 'Groww', ticker: 'GROWW', vertical: 'fintech', exchange: 'NSE', sharesOutstanding: 850000000 },
  { id: generateId('Paytm'), name: 'Paytm', ticker: 'PAYTM', vertical: 'fintech', exchange: 'NSE', sharesOutstanding: 635000000 },
  { id: generateId('Pine Labs'), name: 'Pine Labs', ticker: 'PINELABS', vertical: 'fintech', exchange: 'NSE', sharesOutstanding: 65000000 },
  { id: generateId('Zaggle'), name: 'Zaggle', ticker: 'ZAGGLE', vertical: 'fintech', exchange: 'NSE', sharesOutstanding: 95000000 },
  { id: generateId('MobiKwik'), name: 'MobiKwik', ticker: 'MOBIKWIK', vertical: 'fintech', exchange: 'NSE', sharesOutstanding: 70000000 },
  
  // B2B (8 companies)
  { id: generateId('Delhivery'), name: 'Delhivery', ticker: 'DELHIVERY', vertical: 'b2b', exchange: 'NSE', sharesOutstanding: 740000000 },
  { id: generateId('IndiaMART'), name: 'IndiaMART', ticker: 'INDIAMART', vertical: 'b2b', exchange: 'NSE', sharesOutstanding: 60000000 },
  { id: generateId('Awfis'), name: 'Awfis', ticker: 'AWFIS', vertical: 'b2b', exchange: 'NSE', sharesOutstanding: 75000000 },
  { id: generateId('Medi Assist'), name: 'Medi Assist', ticker: 'MEDIASSIST', vertical: 'b2b', exchange: 'NSE', sharesOutstanding: 80000000 },
  { id: generateId('IdeaForge'), name: 'IdeaForge', ticker: 'IDEAFORGE', vertical: 'b2b', exchange: 'NSE', sharesOutstanding: 40000000 },
  { id: generateId('IndiQube'), name: 'IndiQube', ticker: 'INDIQUBE', vertical: 'b2b', exchange: 'NSE', sharesOutstanding: 58000000 },
  { id: generateId('Tracxn'), name: 'Tracxn', ticker: 'TRACXN', vertical: 'b2b', exchange: 'NSE', sharesOutstanding: 95000000 },
  { id: generateId('HomeFirst'), name: 'HomeFirst', ticker: 'HOMEFIRST', vertical: 'b2b', exchange: 'NSE', sharesOutstanding: 88000000 },
  
  // BFSI (5 companies)
  { id: generateId('Digit'), name: 'Digit', ticker: 'DIGIT', vertical: 'bfsi', exchange: 'NSE', sharesOutstanding: 920000000 },
  { id: generateId('Aadhar Housing Finance'), name: 'Aadhar Housing Finance', ticker: 'AADHARHFC', vertical: 'bfsi', exchange: 'NSE', sharesOutstanding: 420000000 },
  { id: generateId('Five Star'), name: 'Five Star', ticker: 'FIVESTAR', vertical: 'bfsi', exchange: 'NSE', sharesOutstanding: 292000000 },
  { id: generateId('India Shelter'), name: 'India Shelter', ticker: 'INDSHLTR', vertical: 'bfsi', exchange: 'NSE', sharesOutstanding: 110000000 },
  { id: generateId('Northern Arc'), name: 'Northern Arc', ticker: 'NORTHARC', vertical: 'bfsi', exchange: 'NSE', sharesOutstanding: 145000000 },
  
  // Software (4 companies)
  { id: generateId('Freshworks'), name: 'Freshworks', ticker: 'FRSH', vertical: 'software', exchange: 'NASDAQ', sharesOutstanding: 295000000 },
  { id: generateId('MapmyIndia'), name: 'MapmyIndia', ticker: 'MAPMYIND', vertical: 'software', exchange: 'NSE', sharesOutstanding: 54000000 },
  { id: generateId('RateGain'), name: 'RateGain', ticker: 'RATEGAIN', vertical: 'software', exchange: 'NSE', sharesOutstanding: 110000000 },
  { id: generateId('Unicommerce'), name: 'Unicommerce', ticker: 'UNIGRP', vertical: 'software', exchange: 'NSE', sharesOutstanding: 60000000 },
  
  // Others (2 companies)
  { id: generateId('Info Edge'), name: 'Info Edge', ticker: 'NAUKRI', vertical: 'others', exchange: 'NSE', sharesOutstanding: 129000000 },
  { id: generateId('Nazara'), name: 'Nazara', ticker: 'NAZARA', vertical: 'others', exchange: 'NSE', sharesOutstanding: 68000000 },
];

// Generate realistic historical price data from Jan 1, 2023 (inception)
export function generateHistoricalData() {
  const startDate = new Date('2023-01-01');
  const today = new Date();
  const data = [];
  
  // Base prices for each company (as of inception)
  const basePrices = {};
  COMPANIES.forEach(company => {
    // Generate realistic base prices based on company characteristics
    const priceRanges = {
      'platforms': { min: 100, max: 2000 },
      'consumer_brands': { min: 200, max: 5000 },
      'fintech': { min: 50, max: 1500 },
      'b2b': { min: 150, max: 3000 },
      'bfsi': { min: 100, max: 800 },
      'software': { min: 200, max: 2500 },
      'others': { min: 500, max: 8000 },
    };
    const range = priceRanges[company.vertical];
    basePrices[company.id] = Math.random() * (range.max - range.min) + range.min;
  });

  // Generate daily data
  let currentDate = new Date(startDate);
  const prices = { ...basePrices };
  
  while (currentDate <= today) {
    // Skip weekends
    const dayOfWeek = currentDate.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const dateStr = currentDate.toISOString().split('T')[0];
      
      COMPANIES.forEach(company => {
        // Random daily change between -5% and +5%
        const dailyChange = (Math.random() - 0.48) * 0.1; // Slight upward bias
        prices[company.id] = Math.max(10, prices[company.id] * (1 + dailyChange));
        
        const price = prices[company.id];
        const marketCap = price * company.sharesOutstanding;
        
        data.push({
          date: dateStr,
          companyId: company.id,
          closePrice: Math.round(price * 100) / 100,
          marketCap: Math.round(marketCap),
          currency: company.exchange === 'NSE' ? 'INR' : 'USD',
        });
      });
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return data;
}

// Generate benchmark data
export function generateBenchmarkData() {
  const startDate = new Date('2023-01-01');
  const today = new Date();
  const data = [];
  
  // Base values
  let sp500 = 3850;
  let nasdaq = 10500;
  let nifty50 = 18100;
  let bseMidcap = 25000;
  
  let currentDate = new Date(startDate);
  
  while (currentDate <= today) {
    const dayOfWeek = currentDate.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const dateStr = currentDate.toISOString().split('T')[0];
      
      // Random daily changes
      sp500 = sp500 * (1 + (Math.random() - 0.48) * 0.02);
      nasdaq = nasdaq * (1 + (Math.random() - 0.47) * 0.025);
      nifty50 = nifty50 * (1 + (Math.random() - 0.46) * 0.02);
      bseMidcap = bseMidcap * (1 + (Math.random() - 0.45) * 0.025);
      
      data.push({
        date: dateStr,
        sp500: Math.round(sp500 * 100) / 100,
        nasdaq: Math.round(nasdaq * 100) / 100,
        nifty50: Math.round(nifty50 * 100) / 100,
        bseMidcap: Math.round(bseMidcap * 100) / 100,
      });
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return data;
}

// Valuation metrics (manually updatable)
export const VALUATION_METRICS = {
  rgi: {
    evEbitda: 28.5,
    revenueCagr: 32.4,
  },
  bseMidcap: {
    evEbitda: 18.2,
    revenueCagr: 14.8,
  },
  nifty50: {
    evEbitda: 15.6,
    revenueCagr: 12.2,
  },
};
