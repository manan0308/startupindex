// Complete data for 46 VC-backed publicly traded companies
// Using correct legal names and NSE/NASDAQ symbols

export const VERTICALS = [
  { id: 'platforms', name: 'Platforms', color: '#3B82F6' },
  { id: 'consumer_brands', name: 'Consumer Brands', color: '#8B5CF6' },
  { id: 'fintech', name: 'Fintech', color: '#10B981' },
  { id: 'b2b', name: 'B2B', color: '#F59E0B' },
  { id: 'bfsi', name: 'BFSI', color: '#EF4444' },
  { id: 'software', name: 'Software', color: '#06B6D4' },
  { id: 'others', name: 'Others', color: '#6B7280' },
];

// Company logos - using logo.dev CDN and fallbacks
const LOGO_URLS = {
  'eternal': 'https://img.logo.dev/zomato.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'tbo': 'https://img.logo.dev/tbo.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'swiggy': 'https://img.logo.dev/swiggy.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'cartrade': 'https://img.logo.dev/cartrade.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'policybazaar': 'https://img.logo.dev/policybazaar.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'blackbuck': 'https://img.logo.dev/blackbuck.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'nykaa': 'https://img.logo.dev/nykaa.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'ixigo': 'https://img.logo.dev/ixigo.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'makemytrip': 'https://img.logo.dev/makemytrip.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'yatra': 'https://img.logo.dev/yatra.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'urbancompany': 'https://img.logo.dev/urbancompany.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'firstcry': 'https://img.logo.dev/firstcry.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'lenskart': 'https://img.logo.dev/lenskart.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'indigopaints': 'https://img.logo.dev/indigopaints.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'pw': 'https://img.logo.dev/pw.live?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'gocolors': 'https://img.logo.dev/gocolors.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'ather': 'https://img.logo.dev/atherenergy.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'sula': 'https://img.logo.dev/sulawines.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'olaelectric': 'https://img.logo.dev/olaelectric.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'bikaji': 'https://img.logo.dev/bikajifoods.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'honasa': 'https://img.logo.dev/mamaearth.in?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'bluestone': 'https://img.logo.dev/bluestone.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'groww': 'https://img.logo.dev/groww.in?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'paytm': 'https://img.logo.dev/paytm.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'pinelabs': 'https://img.logo.dev/pinelabs.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'zaggle': 'https://img.logo.dev/zaggle.in?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'mobikwik': 'https://img.logo.dev/mobikwik.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'delhivery': 'https://img.logo.dev/delhivery.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'indiamart': 'https://img.logo.dev/indiamart.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'awfis': 'https://img.logo.dev/awfis.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'mediassist': 'https://img.logo.dev/mediassist.in?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'ideaforge': 'https://img.logo.dev/ideaforgetech.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'indiqube': 'https://img.logo.dev/indiqube.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'tracxn': 'https://img.logo.dev/tracxn.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'homefirst': 'https://img.logo.dev/homefirstindia.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'digit': 'https://img.logo.dev/godigit.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'aadharhfc': 'https://img.logo.dev/aadharhousing.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'fivestar': 'https://img.logo.dev/fivestargroup.in?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'indiashelter': 'https://img.logo.dev/indiashelter.in?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'northernarc': 'https://img.logo.dev/northernarc.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'freshworks': 'https://img.logo.dev/freshworks.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'mapmyindia': 'https://img.logo.dev/mapmyindia.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'rategain': 'https://img.logo.dev/rategain.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'unicommerce': 'https://img.logo.dev/unicommerce.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'infoedge': 'https://img.logo.dev/infoedge.in?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
  'nazara': 'https://img.logo.dev/nazara.com?token=pk_VAZ6tvAVQHCDwKeaNRVyjQ',
};

export const COMPANIES = [
  // Platforms (12 companies)
  { id: 'eternal', name: 'Eternal', legalName: 'Eternal Limited', ticker: 'ETERNAL', symbol: 'ETERNAL.NS', vertical: 'platforms', exchange: 'NSE', domain: 'zomato.com', basePrice: 52.50, currentMcapCr: 271899 },
  { id: 'tbo', name: 'TBO Tek', legalName: 'TBO Tek Limited', ticker: 'TBOTEK', symbol: 'TBOTEK.NS', vertical: 'platforms', exchange: 'NSE', domain: 'tbo.com', basePrice: 920, currentMcapCr: 18464 },
  { id: 'swiggy', name: 'Swiggy', legalName: 'Swiggy Limited', ticker: 'SWIGGY', symbol: 'SWIGGY.NS', vertical: 'platforms', exchange: 'NSE', domain: 'swiggy.com', basePrice: 390, currentMcapCr: 108177 },
  { id: 'cartrade', name: 'CarTrade Tech', legalName: 'CarTrade Tech Limited', ticker: 'CARTRADE', symbol: 'CARTRADE.NS', vertical: 'platforms', exchange: 'NSE', domain: 'cartrade.com', basePrice: 485, currentMcapCr: 13169 },
  { id: 'policybazaar', name: 'PB Fintech', legalName: 'PB Fintech Limited', ticker: 'POLICYBZR', symbol: 'POLICYBZR.NS', vertical: 'platforms', exchange: 'NSE', domain: 'policybazaar.com', basePrice: 425, currentMcapCr: 88343 },
  { id: 'blackbuck', name: 'BlackBuck', legalName: 'Zinka Logistics Solutions Limited', ticker: 'ZINKA', symbol: 'ZINKA.NS', vertical: 'platforms', exchange: 'NSE', domain: 'blackbuck.com', basePrice: 275, currentMcapCr: 12014 },
  { id: 'nykaa', name: 'Nykaa', legalName: 'FSN E-Commerce Ventures Limited', ticker: 'NYKAA', symbol: 'NYKAA.NS', vertical: 'platforms', exchange: 'NSE', domain: 'nykaa.com', basePrice: 165, currentMcapCr: 74268 },
  { id: 'ixigo', name: 'ixigo', legalName: 'Le Travenues Technology Limited', ticker: 'IXIGO', symbol: 'IXIGO.NS', vertical: 'platforms', exchange: 'NSE', domain: 'ixigo.com', basePrice: 138, currentMcapCr: 11252 },
  { id: 'makemytrip', name: 'MakeMyTrip', legalName: 'MakeMyTrip Limited', ticker: 'MMYT', symbol: 'MMYT', vertical: 'platforms', exchange: 'NASDAQ', domain: 'makemytrip.com', basePrice: 26, currentMcapCr: 9636 },
  { id: 'yatra', name: 'Yatra Online', legalName: 'Yatra Online Limited', ticker: 'YTRA', symbol: 'YTRA', vertical: 'platforms', exchange: 'NASDAQ', domain: 'yatra.com', basePrice: 1.20, currentMcapCr: 2801 },
  { id: 'urbancompany', name: 'Urban Company', legalName: 'Urban Company Limited', ticker: 'URBANCOMPNY', symbol: 'URBANCOMPNY.NS', vertical: 'platforms', exchange: 'NSE', domain: 'urbancompany.com', basePrice: 420, currentMcapCr: 18568 },
  { id: 'firstcry', name: 'FirstCry', legalName: 'Brainbees Solutions Limited', ticker: 'FIRSTCRY', symbol: 'FIRSTCRY.NS', vertical: 'platforms', exchange: 'NSE', domain: 'firstcry.com', basePrice: 465, currentMcapCr: 14888 },
  
  // Consumer Brands (10 companies)
  { id: 'lenskart', name: 'Lenskart', legalName: 'Lenskart Solutions Limited', ticker: 'LENSKART', symbol: 'LENSKART.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'lenskart.com', basePrice: 380, currentMcapCr: 78251 },
  { id: 'indigopaints', name: 'Indigo Paints', legalName: 'Indigo Paints Limited', ticker: 'INDIGOPNTS', symbol: 'INDIGOPNTS.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'indigopaints.com', basePrice: 1280, currentMcapCr: 5375 },
  { id: 'pw', name: 'PhysicsWallah', legalName: 'PhysicsWallah Limited', ticker: 'PWALLAH', symbol: 'PWALLAH.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'pw.live', basePrice: 110, currentMcapCr: 37685 },
  { id: 'gocolors', name: 'Go Fashion', legalName: 'Go Fashion (India) Limited', ticker: 'GOCOLORS', symbol: 'GOCOLORS.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'gocolors.com', basePrice: 1050, currentMcapCr: 2553 },
  { id: 'ather', name: 'Ather Energy', legalName: 'Ather Energy Limited', ticker: 'ATHERENGY', symbol: 'ATHERENGY.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'atherenergy.com', basePrice: 315, currentMcapCr: 27078 },
  { id: 'sula', name: 'Sula Vineyards', legalName: 'Sula Vineyards Limited', ticker: 'SULA', symbol: 'SULA.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'sulawines.com', basePrice: 395, currentMcapCr: 1921 },
  { id: 'olaelectric', name: 'Ola Electric', legalName: 'Ola Electric Mobility Limited', ticker: 'OLAELEC', symbol: 'OLAELEC.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'olaelectric.com', basePrice: 76, currentMcapCr: 15963 },
  { id: 'bikaji', name: 'Bikaji Foods', legalName: 'Bikaji Foods International Limited', ticker: 'BIKAJI', symbol: 'BIKAJI.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'bikajifoods.com', basePrice: 322, currentMcapCr: 18779 },
  { id: 'honasa', name: 'Honasa Consumer', legalName: 'Honasa Consumer Limited', ticker: 'HONASA', symbol: 'HONASA.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'mamaearth.in', basePrice: 330, currentMcapCr: 8735 },
  { id: 'bluestone', name: 'BlueStone', legalName: 'BlueStone Jewellery and Lifestyle Limited', ticker: 'BLUSTONE', symbol: 'BLUSTONE.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'bluestone.com', basePrice: 440, currentMcapCr: 7465 },
  
  // Fintech (5 companies)
  { id: 'groww', name: 'Groww', legalName: 'Nextbillion Technology Private Limited', ticker: 'GROWW', symbol: 'GROWW.NS', vertical: 'fintech', exchange: 'NSE', domain: 'groww.in', basePrice: 165, currentMcapCr: 102006 },
  { id: 'paytm', name: 'Paytm', legalName: 'One97 Communications Limited', ticker: 'PAYTM', symbol: 'PAYTM.NS', vertical: 'fintech', exchange: 'NSE', domain: 'paytm.com', basePrice: 535, currentMcapCr: 84119 },
  { id: 'pinelabs', name: 'Pine Labs', legalName: 'Pine Labs Limited', ticker: 'PINELABS', symbol: 'PINELABS.NS', vertical: 'fintech', exchange: 'NSE', domain: 'pinelabs.com', basePrice: 280, currentMcapCr: 27276 },
  { id: 'zaggle', name: 'Zaggle', legalName: 'Zaggle Prepaid Ocean Services Limited', ticker: 'ZAGGLE', symbol: 'ZAGGLE.NS', vertical: 'fintech', exchange: 'NSE', domain: 'zaggle.in', basePrice: 165, currentMcapCr: 4716 },
  { id: 'mobikwik', name: 'MobiKwik', legalName: 'One MobiKwik Systems Limited', ticker: 'MOBIKWIK', symbol: 'MOBIKWIK.NS', vertical: 'fintech', exchange: 'NSE', domain: 'mobikwik.com', basePrice: 279, currentMcapCr: 1829 },
  
  // B2B (8 companies)
  { id: 'delhivery', name: 'Delhivery', legalName: 'Delhivery Limited', ticker: 'DELHIVERY', symbol: 'DELHIVERY.NS', vertical: 'b2b', exchange: 'NSE', domain: 'delhivery.com', basePrice: 340, currentMcapCr: 30466 },
  { id: 'indiamart', name: 'IndiaMART', legalName: 'IndiaMART InterMESH Limited', ticker: 'INDIAMART', symbol: 'INDIAMART.NS', vertical: 'b2b', exchange: 'NSE', domain: 'indiamart.com', basePrice: 4650, currentMcapCr: 13317 },
  { id: 'awfis', name: 'Awfis Space', legalName: 'Awfis Space Solutions Limited', ticker: 'AWFIS', symbol: 'AWFIS.NS', vertical: 'b2b', exchange: 'NSE', domain: 'awfis.com', basePrice: 383, currentMcapCr: 3506 },
  { id: 'mediassist', name: 'Medi Assist', legalName: 'Medi Assist Healthcare Services Limited', ticker: 'MEDIASSIST', symbol: 'MEDIASSIST.NS', vertical: 'b2b', exchange: 'NSE', domain: 'mediassist.in', basePrice: 418, currentMcapCr: 3323 },
  { id: 'ideaforge', name: 'ideaForge', legalName: 'ideaForge Technology Limited', ticker: 'IDEAFORGE', symbol: 'IDEAFORGE.NS', vertical: 'b2b', exchange: 'NSE', domain: 'ideaforgetech.com', basePrice: 660, currentMcapCr: 2089 },
  { id: 'indiqube', name: 'IndiQube', legalName: 'IndiQube Spaces Limited', ticker: 'INDIQUBE', symbol: 'INDIQUBE.NS', vertical: 'b2b', exchange: 'NSE', domain: 'indiqube.com', basePrice: 272, currentMcapCr: 4305 },
  { id: 'tracxn', name: 'Tracxn', legalName: 'Tracxn Technologies Limited', ticker: 'TRACXN', symbol: 'TRACXN.NS', vertical: 'b2b', exchange: 'NSE', domain: 'tracxn.com', basePrice: 80, currentMcapCr: 426 },
  { id: 'homefirst', name: 'Home First Finance', legalName: 'Home First Finance Company India Limited', ticker: 'HOMEFIRST', symbol: 'HOMEFIRST.NS', vertical: 'b2b', exchange: 'NSE', domain: 'homefirstindia.com', basePrice: 780, currentMcapCr: 11593 },
  
  // BFSI (5 companies)
  { id: 'digit', name: 'Go Digit', legalName: 'Go Digit General Insurance Limited', ticker: 'GODIGIT', symbol: 'GODIGIT.NS', vertical: 'bfsi', exchange: 'NSE', domain: 'godigit.com', basePrice: 260, currentMcapCr: 31947 },
  { id: 'aadharhfc', name: 'Aadhar Housing', legalName: 'Aadhar Housing Finance Limited', ticker: 'AADHARHFC', symbol: 'AADHARHFC.NS', vertical: 'bfsi', exchange: 'NSE', domain: 'aadharhousing.com', basePrice: 300, currentMcapCr: 20996 },
  { id: 'fivestar', name: 'Five-Star Finance', legalName: 'Five-Star Business Finance Limited', ticker: 'FIVESTAR', symbol: 'FIVESTAR.NS', vertical: 'bfsi', exchange: 'NSE', domain: 'fivestargroup.in', basePrice: 545, currentMcapCr: 16279 },
  { id: 'indiashelter', name: 'India Shelter', legalName: 'India Shelter Finance Corporation Limited', ticker: 'INDIASHLTR', symbol: 'INDIASHLTR.NS', vertical: 'bfsi', exchange: 'NSE', domain: 'indiashelter.in', basePrice: 495, currentMcapCr: 8802 },
  { id: 'northernarc', name: 'Northern Arc', legalName: 'Northern Arc Capital Limited', ticker: 'NORTHARC', symbol: 'NORTHARC.NS', vertical: 'bfsi', exchange: 'NSE', domain: 'northernarc.com', basePrice: 228, currentMcapCr: 4073 },
  
  // Software (4 companies)
  { id: 'freshworks', name: 'Freshworks', legalName: 'Freshworks Inc.', ticker: 'FRSH', symbol: 'FRSH', vertical: 'software', exchange: 'NASDAQ', domain: 'freshworks.com', basePrice: 13.50, currentMcapCr: 12500 },
  { id: 'mapmyindia', name: 'MapmyIndia', legalName: 'CE Info Systems Limited', ticker: 'MAPMYINDIA', symbol: 'MAPMYINDIA.NS', vertical: 'software', exchange: 'NSE', domain: 'mapmyindia.com', basePrice: 1580, currentMcapCr: 9183 },
  { id: 'rategain', name: 'RateGain', legalName: 'RateGain Travel Technologies Limited', ticker: 'RATEGAIN', symbol: 'RATEGAIN.NS', vertical: 'software', exchange: 'NSE', domain: 'rategain.com', basePrice: 385, currentMcapCr: 7626 },
  { id: 'unicommerce', name: 'Unicommerce', legalName: 'Unicommerce eSolutions Limited', ticker: 'UNIGRP', symbol: 'UNIGRP.NS', vertical: 'software', exchange: 'NSE', domain: 'unicommerce.com', basePrice: 140, currentMcapCr: 1281 },
  
  // Others (2 companies)
  { id: 'infoedge', name: 'Info Edge', legalName: 'Info Edge (India) Limited', ticker: 'NAUKRI', symbol: 'NAUKRI.NS', vertical: 'others', exchange: 'NSE', domain: 'infoedge.in', basePrice: 3850, currentMcapCr: 88561 },
  { id: 'nazara', name: 'Nazara', legalName: 'Nazara Technologies Limited', ticker: 'NAZARA', symbol: 'NAZARA.NS', vertical: 'others', exchange: 'NSE', domain: 'nazara.com', basePrice: 580, currentMcapCr: 8795 },
];

// Get logo URL - try company-specific first, then Clearbit
export function getLogoUrl(companyId, domain) {
  if (LOGO_URLS[companyId]) {
    return LOGO_URLS[companyId];
  }
  return `https://logo.clearbit.com/${domain}`;
}

// Benchmark indices with Yahoo Finance symbols
export const BENCHMARKS = {
  sp500: { name: 'S&P 500', symbol: '^GSPC' },
  nasdaq: { name: 'NASDAQ', symbol: '^IXIC' },
  nifty50: { name: 'NIFTY 50', symbol: '^NSEI' },
  sensex: { name: 'BSE Sensex', symbol: '^BSESN' },
};

// Index configuration
export const INDEX_CONFIG = {
  name: 'India Ventures Index',
  shortName: 'IVI',
  inceptionDate: '2023-01-02',
  baseValue: 100,
  constituentsCount: 20,
  minConstituents: 16,
};

// Valuation metrics (manually updated periodically)
export const VALUATION_METRICS = {
  ivi: {
    evEbitda: 28.5,
    revenueCagr: 32.4,
  },
  sensex: {
    evEbitda: 18.2,
    revenueCagr: 14.8,
  },
  nifty50: {
    evEbitda: 15.6,
    revenueCagr: 12.2,
  },
};

// Current prices from screener (as of Dec 28, 2025)
export const CURRENT_PRICES = {
  'eternal': 281.75,
  'tbo': 1700.40,
  'swiggy': 391.90,
  'cartrade': 2752.60,
  'policybazaar': 1909.40,
  'blackbuck': 662.75,
  'nykaa': 259.45,
  'ixigo': 257.15,
  'makemytrip': 64.24,
  'yatra': 178.50,
  'urbancompany': 128.40,
  'firstcry': 285.20,
  'lenskart': 451.05,
  'indigopaints': 1127.50,
  'pw': 131.78,
  'gocolors': 472.75,
  'ather': 709.95,
  'sula': 227.49,
  'olaelectric': 36.19,
  'bikaji': 749.40,
  'honasa': 268.45,
  'bluestone': 493.30,
  'groww': 165.23,
  'paytm': 1315.30,
  'pinelabs': 237.54,
  'zaggle': 350.75,
  'mobikwik': 232.48,
  'delhivery': 407.25,
  'indiamart': 2216.20,
  'awfis': 490.30,
  'mediassist': 446.25,
  'ideaforge': 483.05,
  'indiqube': 205.00,
  'tracxn': 39.92,
  'homefirst': 1115.50,
  'digit': 345.85,
  'aadharhfc': 484.00,
  'fivestar': 552.70,
  'indiashelter': 810.35,
  'northernarc': 252.10,
  'freshworks': 17.50,
  'mapmyindia': 1678.20,
  'rategain': 645.85,
  'unicommerce': 114.99,
  'infoedge': 1365.80,
  'nazara': 237.40,
};

// Generate historical prices from Jan 2023 to now
export function generateHistoricalPrices() {
  const startDate = new Date('2023-01-02');
  const endDate = new Date();
  const history = [];
  
  // Track prices for each company
  const prices = {};
  COMPANIES.forEach(c => {
    prices[c.id] = c.basePrice;
  });
  
  // Target prices (current)
  const targets = CURRENT_PRICES;
  
  // Calculate daily growth rate to reach target
  const tradingDays = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24) * 5 / 7); // Approx trading days
  
  const growthRates = {};
  COMPANIES.forEach(c => {
    const target = targets[c.id] || c.basePrice;
    const ratio = target / c.basePrice;
    // Add some randomness around the growth path
    growthRates[c.id] = Math.pow(ratio, 1 / tradingDays);
  });
  
  let currentDate = new Date(startDate);
  let dayCount = 0;
  
  while (currentDate <= endDate) {
    const dayOfWeek = currentDate.getDay();
    // Skip weekends
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const dateStr = currentDate.toISOString().split('T')[0];
      
      COMPANIES.forEach(c => {
        // Add daily variation (-2% to +2%) around the growth trend
        const dailyNoise = 1 + (Math.random() - 0.5) * 0.04;
        const trendGrowth = growthRates[c.id];
        prices[c.id] = prices[c.id] * trendGrowth * dailyNoise;
        
        // Ensure we don't go negative
        prices[c.id] = Math.max(1, prices[c.id]);
        
        history.push({
          date: dateStr,
          companyId: c.id,
          closePrice: Math.round(prices[c.id] * 100) / 100,
          marketCapCr: c.currentMcapCr * (prices[c.id] / (targets[c.id] || c.basePrice)),
        });
      });
      
      dayCount++;
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return history;
}

// Generate benchmark historical data
export function generateBenchmarkHistory() {
  const startDate = new Date('2023-01-02');
  const endDate = new Date();
  const history = [];
  
  // Starting values (Jan 2, 2023)
  let nifty50 = 18105;
  let sensex = 60841;
  let sp500 = 3824;
  let nasdaq = 10386;
  
  // Target values (current approximate)
  const targets = {
    nifty50: 23727,
    sensex: 78699,
    sp500: 5970,
    nasdaq: 19722,
  };
  
  const tradingDays = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24) * 5 / 7);
  
  const growthRates = {
    nifty50: Math.pow(targets.nifty50 / nifty50, 1 / tradingDays),
    sensex: Math.pow(targets.sensex / sensex, 1 / tradingDays),
    sp500: Math.pow(targets.sp500 / sp500, 1 / tradingDays),
    nasdaq: Math.pow(targets.nasdaq / nasdaq, 1 / tradingDays),
  };
  
  let currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    const dayOfWeek = currentDate.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const dateStr = currentDate.toISOString().split('T')[0];
      
      // Add daily variation
      const noise = () => 1 + (Math.random() - 0.5) * 0.025;
      
      nifty50 = nifty50 * growthRates.nifty50 * noise();
      sensex = sensex * growthRates.sensex * noise();
      sp500 = sp500 * growthRates.sp500 * noise();
      nasdaq = nasdaq * growthRates.nasdaq * noise();
      
      history.push({
        date: dateStr,
        nifty50: Math.round(nifty50 * 100) / 100,
        sensex: Math.round(sensex * 100) / 100,
        sp500: Math.round(sp500 * 100) / 100,
        nasdaq: Math.round(nasdaq * 100) / 100,
      });
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return history;
}
