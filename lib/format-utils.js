// Formatting utilities for the dashboard

/**
 * Format a number as percentage with specified decimals
 */
export function formatPercent(value, decimals = 1) {
  if (value === null || value === undefined || isNaN(value)) return '—';
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

/**
 * Format a large number in billions/millions/thousands
 */
export function formatBn(value, currency = 'INR') {
  if (value === null || value === undefined || isNaN(value)) return '—';
  
  const symbol = currency === 'INR' ? '₹' : '$';
  
  if (Math.abs(value) >= 1e12) {
    return `${symbol}${(value / 1e12).toFixed(2)}T`;
  } else if (Math.abs(value) >= 1e9) {
    return `${symbol}${(value / 1e9).toFixed(2)}B`;
  } else if (Math.abs(value) >= 1e7) {
    return `${symbol}${(value / 1e7).toFixed(2)}Cr`;
  } else if (Math.abs(value) >= 1e5) {
    return `${symbol}${(value / 1e5).toFixed(2)}L`;
  } else if (Math.abs(value) >= 1e3) {
    return `${symbol}${(value / 1e3).toFixed(1)}K`;
  }
  return `${symbol}${value.toFixed(0)}`;
}

/**
 * Format currency with proper symbol
 */
export function formatCurrency(value, currency = 'INR', decimals = 2) {
  if (value === null || value === undefined || isNaN(value)) return '—';
  const symbol = currency === 'INR' ? '₹' : '$';
  return `${symbol}${value.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

/**
 * Format date for display
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format timestamp
 */
export function formatTimestamp(date = new Date()) {
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Get color for return value (for heatmap)
 */
export function getReturnColor(value) {
  if (value === null || value === undefined) return 'bg-muted text-muted-foreground';
  
  if (value >= 50) return 'bg-emerald-600 text-white';
  if (value >= 30) return 'bg-emerald-500 text-white';
  if (value >= 15) return 'bg-emerald-400 text-white';
  if (value >= 5) return 'bg-emerald-300 text-emerald-900';
  if (value >= 0) return 'bg-emerald-100 text-emerald-800';
  if (value >= -5) return 'bg-amber-100 text-amber-800';
  if (value >= -15) return 'bg-amber-300 text-amber-900';
  if (value >= -30) return 'bg-red-400 text-white';
  return 'bg-red-600 text-white';
}

/**
 * Get text color for positive/negative values
 */
export function getValueColor(value) {
  if (value === null || value === undefined) return 'text-muted-foreground';
  if (value > 0) return 'text-emerald-600';
  if (value < 0) return 'text-red-600';
  return 'text-muted-foreground';
}
