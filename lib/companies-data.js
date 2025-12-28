// Complete data for 46 VC-backed publicly traded companies
// Classified into 7 verticals with Yahoo Finance symbols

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
  { id: 'eternal', name: 'Eternal (Zomato)', ticker: 'ZOMATO', symbol: 'ZOMATO.NS', vertical: 'platforms', exchange: 'NSE', domain: 'zomato.com', sharesOutstanding: 883000000 },
  { id: 'tbo', name: 'TBO Tek', ticker: 'TBOTEK', symbol: 'TBOTEK.NS', vertical: 'platforms', exchange: 'NSE', domain: 'tbo.com', sharesOutstanding: 45000000 },
  { id: 'swiggy', name: 'Swiggy', ticker: 'SWIGGY', symbol: 'SWIGGY.NS', vertical: 'platforms', exchange: 'NSE', domain: 'swiggy.com', sharesOutstanding: 2200000000 },
  { id: 'cartrade', name: 'CarTrade', ticker: 'CARTRADE', symbol: 'CARTRADE.NS', vertical: 'platforms', exchange: 'NSE', domain: 'cartrade.com', sharesOutstanding: 47000000 },
  { id: 'policybazaar', name: 'PB Fintech', ticker: 'POLICYBZR', symbol: 'POLICYBZR.NS', vertical: 'platforms', exchange: 'NSE', domain: 'policybazaar.com', sharesOutstanding: 450000000 },
  { id: 'blackbuck', name: 'Zinka (BlackBuck)', ticker: 'ZINKA', symbol: 'ZINKA.NS', vertical: 'platforms', exchange: 'NSE', domain: 'blackbuck.com', sharesOutstanding: 380000000 },
  { id: 'nykaa', name: 'Nykaa', ticker: 'NYKAA', symbol: 'NYKAA.NS', vertical: 'platforms', exchange: 'NSE', domain: 'nykaa.com', sharesOutstanding: 2850000000 },
  { id: 'ixigo', name: 'ixigo', ticker: 'IXIGO', symbol: 'IXIGO.NS', vertical: 'platforms', exchange: 'NSE', domain: 'ixigo.com', sharesOutstanding: 380000000 },
  { id: 'makemytrip', name: 'MakeMyTrip', ticker: 'MMYT', symbol: 'MMYT', vertical: 'platforms', exchange: 'NASDAQ', domain: 'makemytrip.com', sharesOutstanding: 110000000 },
  { id: 'yatra', name: 'Yatra', ticker: 'YTRA', symbol: 'YTRA', vertical: 'platforms', exchange: 'NASDAQ', domain: 'yatra.com', sharesOutstanding: 55000000 },
  { id: 'urbancompany', name: 'Urban Company', ticker: 'URBANCOMP', symbol: 'URBANCOMP.NS', vertical: 'platforms', exchange: 'NSE', domain: 'urbancompany.com', sharesOutstanding: 62000000 },
  { id: 'firstcry', name: 'FirstCry', ticker: 'FIRSTCRY', symbol: 'FIRSTCRY.NS', vertical: 'platforms', exchange: 'NSE', domain: 'firstcry.com', sharesOutstanding: 520000000 },
  
  // Consumer Brands (10 companies)
  { id: 'lenskart', name: 'Lenskart', ticker: 'LENSKART', symbol: 'LENSKART.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'lenskart.com', sharesOutstanding: 280000000 },
  { id: 'indigo', name: 'IndiGo', ticker: 'INDIGO', symbol: 'INDIGO.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'goindigo.in', sharesOutstanding: 385000000 },
  { id: 'pw', name: 'Physics Wallah', ticker: 'PWALLAH', symbol: 'PWALLAH.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'pw.live', sharesOutstanding: 145000000 },
  { id: 'gocolors', name: 'Go Fashion', ticker: 'GOCOLORS', symbol: 'GOCOLORS.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'gocolors.com', sharesOutstanding: 54000000 },
  { id: 'ather', name: 'Ather Energy', ticker: 'ATHERENR', symbol: 'ATHERENR.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'atherenergy.com', sharesOutstanding: 290000000 },
  { id: 'sula', name: 'Sula Vineyards', ticker: 'SULA', symbol: 'SULA.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'sulawines.com', sharesOutstanding: 84000000 },
  { id: 'olaelectric', name: 'Ola Electric', ticker: 'OLAELEC', symbol: 'OLAELEC.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'olaelectric.com', sharesOutstanding: 4400000000 },
  { id: 'bikaji', name: 'Bikaji Foods', ticker: 'BIKAJI', symbol: 'BIKAJI.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'bikajifoods.com', sharesOutstanding: 250000000 },
  { id: 'honasa', name: 'Honasa (Mamaearth)', ticker: 'HONASA', symbol: 'HONASA.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'mamaearth.in', sharesOutstanding: 324000000 },
  { id: 'bluestone', name: 'Bluestone', ticker: 'BLUESTONE', symbol: 'BLUESTONE.NS', vertical: 'consumer_brands', exchange: 'NSE', domain: 'bluestone.com', sharesOutstanding: 110000000 },
  
  // Fintech (5 companies)
  { id: 'groww', name: 'Groww', ticker: 'GROWW', symbol: 'GROWW.NS', vertical: 'fintech', exchange: 'NSE', domain: 'groww.in', sharesOutstanding: 850000000 },
  { id: 'paytm', name: 'Paytm', ticker: 'PAYTM', symbol: 'PAYTM.NS', vertical: 'fintech', exchange: 'NSE', domain: 'paytm.com', sharesOutstanding: 635000000 },
  { id: 'pinelabs', name: 'Pine Labs', ticker: 'PINELABS', symbol: 'PINELABS.NS', vertical: 'fintech', exchange: 'NSE', domain: 'pinelabs.com', sharesOutstanding: 65000000 },
  { id: 'zaggle', name: 'Zaggle', ticker: 'ZAGGLE', symbol: 'ZAGGLE.NS', vertical: 'fintech', exchange: 'NSE', domain: 'zaggle.in', sharesOutstanding: 95000000 },
  { id: 'mobikwik', name: 'MobiKwik', ticker: 'MOBIKWIK', symbol: 'MOBIKWIK.NS', vertical: 'fintech', exchange: 'NSE', domain: 'mobikwik.com', sharesOutstanding: 70000000 },
  
  // B2B (8 companies)
  { id: 'delhivery', name: 'Delhivery', ticker: 'DELHIVERY', symbol: 'DELHIVERY.NS', vertical: 'b2b', exchange: 'NSE', domain: 'delhivery.com', sharesOutstanding: 740000000 },
  { id: 'indiamart', name: 'IndiaMART', ticker: 'INDIAMART', symbol: 'INDIAMART.NS', vertical: 'b2b', exchange: 'NSE', domain: 'indiamart.com', sharesOutstanding: 60000000 },
  { id: 'awfis', name: 'Awfis', ticker: 'AWFIS', symbol: 'AWFIS.NS', vertical: 'b2b', exchange: 'NSE', domain: 'awfis.com', sharesOutstanding: 75000000 },
  { id: 'mediassist', name: 'Medi Assist', ticker: 'MEDIASSIST', symbol: 'MEDIASSIST.NS', vertical: 'b2b', exchange: 'NSE', domain: 'mediassist.in', sharesOutstanding: 80000000 },
  { id: 'ideaforge', name: 'ideaForge', ticker: 'IDEAFORGE', symbol: 'IDEAFORGE.NS', vertical: 'b2b', exchange: 'NSE', domain: 'ideaforgetech.com', sharesOutstanding: 40000000 },
  { id: 'indiqube', name: 'IndiQube', ticker: 'INDIQUBE', symbol: 'INDIQUBE.NS', vertical: 'b2b', exchange: 'NSE', domain: 'indiqube.com', sharesOutstanding: 58000000 },
  { id: 'tracxn', name: 'Tracxn', ticker: 'TRACXN', symbol: 'TRACXN.NS', vertical: 'b2b', exchange: 'NSE', domain: 'tracxn.com', sharesOutstanding: 95000000 },
  { id: 'homefirst', name: 'Home First Finance', ticker: 'HOMEFIRST', symbol: 'HOMEFIRST.NS', vertical: 'b2b', exchange: 'NSE', domain: 'homefirstindia.com', sharesOutstanding: 88000000 },
  
  // BFSI (5 companies)
  { id: 'digit', name: 'Go Digit', ticker: 'GODIGIT', symbol: 'GODIGIT.NS', vertical: 'bfsi', exchange: 'NSE', domain: 'godigit.com', sharesOutstanding: 920000000 },
  { id: 'aadharhfc', name: 'Aadhar Housing', ticker: 'AADHARHFC', symbol: 'AADHARHFC.NS', vertical: 'bfsi', exchange: 'NSE', domain: 'aadharhousing.com', sharesOutstanding: 420000000 },
  { id: 'fivestar', name: 'Five Star Finance', ticker: 'FIVESTAR', symbol: 'FIVESTAR.NS', vertical: 'bfsi', exchange: 'NSE', domain: 'fivestargroup.in', sharesOutstanding: 292000000 },
  { id: 'indiashelter', name: 'India Shelter', ticker: 'INDIASHLTR', symbol: 'INDIASHLTR.NS', vertical: 'bfsi', exchange: 'NSE', domain: 'indiashelter.in', sharesOutstanding: 110000000 },
  { id: 'northernarc', name: 'Northern Arc', ticker: 'NORTHARC', symbol: 'NORTHARC.NS', vertical: 'bfsi', exchange: 'NSE', domain: 'northernarc.com', sharesOutstanding: 145000000 },
  
  // Software (4 companies)
  { id: 'freshworks', name: 'Freshworks', ticker: 'FRSH', symbol: 'FRSH', vertical: 'software', exchange: 'NASDAQ', domain: 'freshworks.com', sharesOutstanding: 295000000 },
  { id: 'mapmyindia', name: 'MapmyIndia', ticker: 'MAPMYINDIA', symbol: 'MAPMYINDIA.NS', vertical: 'software', exchange: 'NSE', domain: 'mapmyindia.com', sharesOutstanding: 54000000 },
  { id: 'rategain', name: 'RateGain', ticker: 'RATEGAIN', symbol: 'RATEGAIN.NS', vertical: 'software', exchange: 'NSE', domain: 'rategain.com', sharesOutstanding: 110000000 },
  { id: 'unicommerce', name: 'Unicommerce', ticker: 'UNICOMMERCE', symbol: 'UNICOMMERCE.NS', vertical: 'software', exchange: 'NSE', domain: 'unicommerce.com', sharesOutstanding: 60000000 },
  
  // Others (2 companies)
  { id: 'infoedge', name: 'Info Edge', ticker: 'NAUKRI', symbol: 'NAUKRI.NS', vertical: 'others', exchange: 'NSE', domain: 'infoedge.in', sharesOutstanding: 129000000 },
  { id: 'nazara', name: 'Nazara', ticker: 'NAZARA', symbol: 'NAZARA.NS', vertical: 'others', exchange: 'NSE', domain: 'nazara.com', sharesOutstanding: 68000000 },
];

// Benchmark indices with Yahoo Finance symbols
export const BENCHMARKS = {
  sp500: { name: 'S&P 500', symbol: '^GSPC' },
  nasdaq: { name: 'NASDAQ', symbol: '^IXIC' },
  nifty50: { name: 'NIFTY 50', symbol: '^NSEI' },
  bseMidcap: { name: 'BSE Midcap', symbol: 'BSE-MIDCAP.BO' },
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
  bseMidcap: {
    evEbitda: 18.2,
    revenueCagr: 14.8,
  },
  nifty50: {
    evEbitda: 15.6,
    revenueCagr: 12.2,
  },
};

// Get logo URL using Clearbit
export function getLogoUrl(domain) {
  return `https://logo.clearbit.com/${domain}`;
}
