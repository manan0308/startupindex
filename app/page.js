'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  RefreshCw, TrendingUp, TrendingDown, Building2, Wallet, BarChart3,
  Search, Filter, ArrowUpRight, ArrowDownRight, Minus, Info, ChevronRight,
  Globe, Layers, Target, PieChart, BookOpen, Zap, AlertCircle,
} from 'lucide-react';

// Utility functions
const formatPercent = (value, decimals = 1) => {
  if (value === null || value === undefined || isNaN(value)) return '—';
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
};

const formatBn = (value, currency = 'INR') => {
  if (value === null || value === undefined || isNaN(value)) return '—';
  const symbol = currency === 'INR' ? '₹' : '$';
  // For INR, values are already in Crores
  if (Math.abs(value) >= 100000) return `${symbol}${(value / 100000).toFixed(2)}L Cr`;
  if (Math.abs(value) >= 1000) return `${symbol}${(value / 1000).toFixed(1)}K Cr`;
  return `${symbol}${value.toLocaleString()} Cr`;
};

const formatCurrency = (value, currency = 'INR') => {
  if (value === null || value === undefined || isNaN(value)) return '—';
  const symbol = currency === 'INR' ? '₹' : '$';
  return `${symbol}${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const getReturnColor = (value) => {
  if (value === null || value === undefined) return 'bg-muted text-muted-foreground';
  if (value >= 50) return 'bg-emerald-600 text-white';
  if (value >= 30) return 'bg-emerald-500 text-white';
  if (value >= 15) return 'bg-emerald-400 text-white';
  if (value >= 5) return 'bg-emerald-300 text-emerald-900';
  if (value >= 0) return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300';
  if (value >= -5) return 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300';
  if (value >= -15) return 'bg-amber-300 text-amber-900';
  if (value >= -30) return 'bg-red-400 text-white';
  return 'bg-red-600 text-white';
};

const getValueColor = (value) => {
  if (value === null || value === undefined) return 'text-muted-foreground';
  if (value > 0) return 'text-emerald-600 dark:text-emerald-400';
  if (value < 0) return 'text-red-600 dark:text-red-400';
  return 'text-muted-foreground';
};

const VERTICAL_COLORS = {
  platforms: '#3B82F6',
  consumer_brands: '#8B5CF6',
  fintech: '#10B981',
  b2b: '#F59E0B',
  bfsi: '#EF4444',
  software: '#06B6D4',
  others: '#6B7280',
};

// Company Logo Component
function CompanyLogo({ logoUrl, name, size = 'md' }) {
  const [imgError, setImgError] = useState(false);
  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };
  
  if (imgError || !logoUrl) {
    return (
      <div className={`${sizeClasses[size]} rounded-md bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center text-xs font-bold text-primary`}>
        {name?.slice(0, 2).toUpperCase()}
      </div>
    );
  }
  
  return (
    <img
      src={logoUrl}
      alt={name}
      className={`${sizeClasses[size]} rounded-md object-contain bg-white`}
      onError={() => setImgError(true)}
    />
  );
}

// KPI Card Component
function KpiCard({ title, value, subtitle, icon: Icon, trend, loading }) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {loading ? (
              <div className="h-8 w-24 animate-pulse rounded bg-muted" />
            ) : (
              <p className="text-2xl font-bold tracking-tight">{value}</p>
            )}
            {subtitle && (
              <p className={`text-sm font-medium ${trend !== undefined ? getValueColor(trend) : 'text-muted-foreground'}`}>
                {subtitle}
              </p>
            )}
          </div>
          {Icon && (
            <div className="rounded-lg bg-primary/10 p-3">
              <Icon className="h-5 w-5 text-primary" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Logo Chip Component
function LogoChip({ company, onClick, showConstituent = false }) {
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm font-medium transition-all hover:border-primary hover:shadow-sm"
    >
      <CompanyLogo logoUrl={company.logoUrl} name={company.name} size="sm" />
      <span className="text-foreground">{company.name}</span>
      {showConstituent && company.isConstituent && (
        <Badge variant="secondary" className="ml-1 text-xs">
          Top 20
        </Badge>
      )}
      <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  );
}

// Heatmap Table Component
function HeatmapTable({ returns, periods, indexName }) {
  const indices = [indexName, 'S&P 500', 'NASDAQ', 'NIFTY 50', 'BSE Sensex'];
  
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="p-3 text-left text-sm font-semibold text-muted-foreground">Index</th>
            {periods.map(period => (
              <th key={period} className="p-3 text-center text-sm font-semibold text-muted-foreground">
                {period}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {indices.map(index => (
            <tr key={index} className="border-t border-border">
              <td className="p-3 font-medium">{index}</td>
              {periods.map(period => {
                const value = returns[index]?.[period];
                return (
                  <td key={period} className="p-2">
                    <div className={`rounded-md p-2 text-center text-sm font-semibold ${getReturnColor(value)}`}>
                      {formatPercent(value)}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Performance Chart Component
function PerformanceChart({ data, range, indexName }) {
  const filteredData = filterDataByRange(data, range);
  
  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={filteredData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis 
          dataKey="date" 
          tickFormatter={(val) => new Date(val).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })}
          className="text-xs"
          tick={{ fill: 'hsl(var(--muted-foreground))' }}
        />
        <YAxis 
          className="text-xs"
          tick={{ fill: 'hsl(var(--muted-foreground))' }}
          tickFormatter={(val) => val.toFixed(0)}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
          }}
          labelFormatter={(val) => formatDate(val)}
          formatter={(value, name) => [value?.toFixed(2), name]}
        />
        <Legend />
        <Line type="monotone" dataKey="ivi" name={indexName} stroke="#3B82F6" strokeWidth={2.5} dot={false} />
        <Line type="monotone" dataKey="nifty50" name="NIFTY 50" stroke="#10B981" strokeWidth={1.5} dot={false} />
        <Line type="monotone" dataKey="sensex" name="BSE Sensex" stroke="#F59E0B" strokeWidth={1.5} dot={false} />
        <Line type="monotone" dataKey="sp500" name="S&P 500" stroke="#8B5CF6" strokeWidth={1.5} dot={false} />
        <Line type="monotone" dataKey="nasdaq" name="NASDAQ" stroke="#06B6D4" strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function filterDataByRange(data, range) {
  if (!data || data.length === 0) return [];
  const now = new Date();
  let cutoff;
  switch (range) {
    case '6M':
      cutoff = new Date(now.setMonth(now.getMonth() - 6));
      break;
    case '1Y':
      cutoff = new Date(now.setFullYear(now.getFullYear() - 1));
      break;
    default:
      return data;
  }
  return data.filter(d => new Date(d.date) >= cutoff);
}

// Company Drawer Component
function CompanyDrawer({ company, open, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (company && open) {
      let isCancelled = false;
      setLoading(true);
      
      fetch(`/api/company/${company.id}`)
        .then(res => res.json())
        .then(data => {
          if (!isCancelled) {
            setDetail(data);
            setLoading(false);
          }
        })
        .catch(() => {
          if (!isCancelled) {
            setLoading(false);
          }
        });
      
      return () => {
        isCancelled = true;
      };
    }
  }, [company, open]);

  if (!company) return null;

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <div className="flex items-center gap-3">
            <CompanyLogo logoUrl={detail?.logoUrl || company.logoUrl} name={company.name} size="lg" />
            <div>
              <SheetTitle className="text-xl">{company.name}</SheetTitle>
              <SheetDescription className="flex items-center gap-2">
                <span>{company.ticker}</span>
                <span>•</span>
                <span>{company.exchange}</span>
                {detail?.isConstituent && (
                  <Badge variant="default" className="ml-2">Constituent</Badge>
                )}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : detail ? (
          <div className="mt-6 space-y-6">
            {!detail.hasLiveData && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
                <AlertCircle className="h-4 w-4" />
                <span>Live data unavailable. Showing cached data.</span>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">Latest Price</p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(detail.price, detail.currency)}
                  </p>
                  {detail.changePercent !== null && (
                    <p className={`text-sm font-medium ${getValueColor(detail.changePercent)}`}>
                      {formatPercent(detail.changePercent)} today
                    </p>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">Market Cap</p>
                  <p className="text-2xl font-bold">
                    {formatBn(detail.marketCap, detail.currency)}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div>
              <h4 className="mb-3 font-semibold">Returns</h4>
              <div className="grid grid-cols-4 gap-2">
                {['1M', '3M', '6M', '1Y'].map(period => (
                  <div key={period} className="text-center">
                    <p className="text-xs text-muted-foreground">{period}</p>
                    <p className={`text-sm font-semibold ${getValueColor(detail.returns?.[period])}`}>
                      {formatPercent(detail.returns?.[period])}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="mb-2 font-semibold">Vertical</h4>
              <Badge style={{ backgroundColor: VERTICAL_COLORS[company.vertical] }} className="text-white">
                {company.vertical?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </Badge>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

// Valuation Comparison Card
function ValuationCard({ title, ivi, sensex, nifty50, unit, indexName }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{unit}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{indexName}</span>
            <span className="text-2xl font-bold text-primary">{ivi}</span>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">BSE Sensex</span>
            <span className="text-lg font-semibold">{sensex}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">NIFTY 50</span>
            <span className="text-lg font-semibold">{nifty50}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Main App Component
export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [config, setConfig] = useState({ name: 'India Ventures Index', shortName: 'IVI' });
  const [overviewData, setOverviewData] = useState(null);
  const [universeData, setUniverseData] = useState(null);
  const [performanceData, setPerformanceData] = useState(null);
  const [valuationData, setValuationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [verticalFilter, setVerticalFilter] = useState('all');
  const [constituentsOnly, setConstituentsOnly] = useState(false);
  const [chartRange, setChartRange] = useState('Since Inception');
  const [lastRefreshed, setLastRefreshed] = useState(null);

  // Fetch data based on active tab
  const fetchData = useCallback(async (tab) => {
    setLoading(true);
    try {
      if (tab === 'overview') {
        const res = await fetch('/api/overview');
        if (res.ok) {
          const data = await res.json();
          if (data && !data.error) {
            setOverviewData(data);
            if (data.config) setConfig(data.config);
            setLastRefreshed(new Date());
          }
        }
      } else if (tab === 'universe') {
        const res = await fetch('/api/universe');
        if (res.ok) {
          const data = await res.json();
          if (data && !data.error) {
            setUniverseData(data);
            if (data.config) setConfig(data.config);
          }
        }
      } else if (tab === 'performance') {
        const res = await fetch('/api/performance');
        if (res.ok) {
          const data = await res.json();
          if (data && !data.error) {
            setPerformanceData(data);
            if (data.config) setConfig(data.config);
          }
        }
      } else if (tab === 'valuation') {
        const res = await fetch('/api/valuation');
        if (res.ok) {
          const data = await res.json();
          if (data && !data.error) {
            setValuationData(data);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const shouldFetch = 
      (activeTab === 'overview' && !overviewData) ||
      (activeTab === 'universe' && !universeData) ||
      (activeTab === 'performance' && !performanceData) ||
      (activeTab === 'valuation' && !valuationData) ||
      activeTab === 'methodology';
    
    if (shouldFetch) {
      fetchData(activeTab);
    } else {
      setLoading(false);
    }
  }, [activeTab, fetchData, overviewData, universeData, performanceData, valuationData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetch('/api/refresh', { method: 'POST' });
      setOverviewData(null);
      setUniverseData(null);
      setPerformanceData(null);
      await fetchData(activeTab);
      setLastRefreshed(new Date());
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleCompanyClick = (company) => {
    setSelectedCompany(company);
    setDrawerOpen(true);
  };

  // Filter universe companies
  const filteredCompanies = universeData?.companies?.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          company.ticker.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVertical = verticalFilter === 'all' || company.vertical === verticalFilter;
    const matchesConstituent = !constituentsOnly || company.isConstituent;
    return matchesSearch && matchesVertical && matchesConstituent;
  }) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">{config.name}</h1>
                <p className="text-xs text-muted-foreground">VC-Backed Public Companies</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right text-sm md:block">
              <p className="text-muted-foreground">
                As of: <span className="font-medium text-foreground">{overviewData?.lastUpdated ? formatDate(overviewData.lastUpdated) : '—'}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Refreshed: {lastRefreshed ? lastRefreshed.toLocaleTimeString('en-IN') : '—'}
              </p>
            </div>
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:grid-cols-none lg:flex">
            <TabsTrigger value="overview" className="gap-2">
              <PieChart className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="universe" className="gap-2">
              <Globe className="h-4 w-4" />
              <span className="hidden sm:inline">Universe</span>
            </TabsTrigger>
            <TabsTrigger value="performance" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Performance</span>
            </TabsTrigger>
            <TabsTrigger value="valuation" className="gap-2">
              <Target className="h-4 w-4" />
              <span className="hidden sm:inline">Valuation</span>
            </TabsTrigger>
            <TabsTrigger value="methodology" className="gap-2">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Methodology</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {loading && !overviewData ? (
              <div className="flex h-64 items-center justify-center">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : overviewData ? (
              <>
                {/* KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                  <KpiCard
                    title="Constituents"
                    value={overviewData.kpis.constituentsCount}
                    subtitle="Top companies by market cap"
                    icon={Layers}
                  />
                  <KpiCard
                    title="Universe"
                    value={overviewData.kpis.universeCount}
                    subtitle="Total VC-backed companies"
                    icon={Globe}
                  />
                  <KpiCard
                    title="Constituents MCap"
                    value={formatBn(overviewData.kpis.constituentsMarketCapCr)}
                    icon={Wallet}
                  />
                  <KpiCard
                    title="Universe MCap"
                    value={formatBn(overviewData.kpis.universeMarketCapCr)}
                    icon={Building2}
                  />
                  <KpiCard
                    title="Index Level"
                    value={overviewData.kpis.indexLevel?.toFixed(2) || '—'}
                    subtitle={`Base: 100 (Jan 2023)`}
                    icon={BarChart3}
                  />
                  <KpiCard
                    title="Since Inception"
                    value={formatPercent(overviewData.kpis.sinceInceptionReturn)}
                    trend={overviewData.kpis.sinceInceptionReturn}
                    icon={TrendingUp}
                  />
                </div>

                {/* Constituents Grid */}
                <Card>
                  <CardHeader>
                    <CardTitle>Index Constituents</CardTitle>
                    <CardDescription>Top 20 companies by market capitalization</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {overviewData.constituents?.map(company => (
                        <LogoChip
                          key={company.id}
                          company={company}
                          onClick={() => handleCompanyClick(company)}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Changes Panel */}
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Additions/Removals */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">What Changed Today</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {overviewData.changes?.additions?.length > 0 ? (
                        <div>
                          <p className="mb-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">+ Added to Index</p>
                          <div className="flex flex-wrap gap-2">
                            {overviewData.changes.additions.map(c => (
                              <Badge key={c.id} variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                {c.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      {overviewData.changes?.removals?.length > 0 ? (
                        <div>
                          <p className="mb-2 text-sm font-medium text-red-600 dark:text-red-400">- Removed from Index</p>
                          <div className="flex flex-wrap gap-2">
                            {overviewData.changes.removals.map(c => (
                              <Badge key={c.id} variant="outline" className="border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
                                {c.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      {(!overviewData.changes?.additions?.length && !overviewData.changes?.removals?.length) && (
                        <p className="text-sm text-muted-foreground">No constituent changes today</p>
                      )}
                    </CardContent>
                  </Card>

                  {/* Biggest Movers */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Biggest Movers</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {overviewData.changes?.biggestMovers?.slice(0, 5).map(mover => (
                          <div key={mover.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <CompanyLogo logoUrl={mover.logoUrl} name={mover.name} size="sm" />
                              <span className="font-medium">{mover.name}</span>
                            </div>
                            <div className={`flex items-center gap-1 font-semibold ${getValueColor(mover.change)}`}>
                              {mover.change > 0 ? <ArrowUpRight className="h-4 w-4" /> : mover.change < 0 ? <ArrowDownRight className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                              {formatPercent(mover.change)}
                            </div>
                          </div>
                        ))}
                        {!overviewData.changes?.biggestMovers?.length && (
                          <p className="text-sm text-muted-foreground">No movers data available</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            ) : null}
          </TabsContent>

          {/* Universe Tab */}
          <TabsContent value="universe" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardContent className="flex flex-wrap items-center gap-4 p-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search companies..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={verticalFilter} onValueChange={setVerticalFilter}>
                  <SelectTrigger className="w-[180px]">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Filter by vertical" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Verticals</SelectItem>
                    {universeData?.verticals?.map(v => (
                      <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant={constituentsOnly ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setConstituentsOnly(!constituentsOnly)}
                >
                  Show Constituents Only
                </Button>
              </CardContent>
            </Card>

            {/* Companies by Vertical */}
            {loading && !universeData ? (
              <div className="flex h-64 items-center justify-center">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : universeData ? (
              <div className="space-y-6">
                {universeData.verticals?.map(vertical => {
                  const companies = filteredCompanies.filter(c => c.vertical === vertical.id);
                  if (companies.length === 0) return null;
                  return (
                    <Card key={vertical.id}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: vertical.color }}
                          />
                          <CardTitle className="text-base">{vertical.name}</CardTitle>
                          <Badge variant="secondary">{companies.length}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {companies.map(company => (
                            <LogoChip
                              key={company.id}
                              company={company}
                              onClick={() => handleCompanyClick(company)}
                              showConstituent
                            />
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : null}
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-6">
            {loading && !performanceData ? (
              <div className="flex h-64 items-center justify-center">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : performanceData ? (
              <>
                {/* Heatmap Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>Return Comparison</CardTitle>
                    <CardDescription>Performance across different time periods</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <HeatmapTable
                      returns={performanceData.returns}
                      periods={performanceData.periods}
                      indexName={config.shortName}
                    />
                  </CardContent>
                </Card>

                {/* Chart */}
                <Card>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <CardTitle>Index Performance</CardTitle>
                        <CardDescription>Normalized to base 100 at inception</CardDescription>
                      </div>
                      <div className="flex gap-2">
                        {['6M', '1Y', 'Since Inception'].map(range => (
                          <Button
                            key={range}
                            variant={chartRange === range ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setChartRange(range)}
                          >
                            {range}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <PerformanceChart
                      data={performanceData.chartData}
                      range={chartRange}
                      indexName={config.shortName}
                    />
                  </CardContent>
                </Card>
              </>
            ) : null}
          </TabsContent>

          {/* Valuation Tab */}
          <TabsContent value="valuation" className="space-y-6">
            {loading && !valuationData ? (
              <div className="flex h-64 items-center justify-center">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : valuationData ? (
              <div className="grid gap-6 md:grid-cols-2">
                <ValuationCard
                  title="EV/EBITDA"
                  unit="Median, Forward Year"
                  ivi={`${valuationData.metrics.ivi.evEbitda}x`}
                  sensex={`${valuationData.metrics.sensex.evEbitda}x`}
                  nifty50={`${valuationData.metrics.nifty50.evEbitda}x`}
                  indexName={config.shortName}
                />
                <ValuationCard
                  title="Revenue CAGR"
                  unit="Median, 3-Year"
                  ivi={`${valuationData.metrics.ivi.revenueCagr}%`}
                  sensex={`${valuationData.metrics.sensex.revenueCagr}%`}
                  nifty50={`${valuationData.metrics.nifty50.revenueCagr}%`}
                  indexName={config.shortName}
                />
              </div>
            ) : null}

            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">About Valuation Metrics</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Valuation metrics are updated periodically based on publicly available financial data.
                      EV/EBITDA represents the median enterprise value to EBITDA ratio for index constituents.
                      Revenue CAGR represents median compound annual growth rate over the past 3 years.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Methodology Tab */}
          <TabsContent value="methodology" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Index Methodology</CardTitle>
                <CardDescription>
                  Rules-based equal-weight index tracking listed VC-backed, tech-enabled companies
                </CardDescription>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none dark:prose-invert">
                <div className="space-y-6">
                  <section>
                    <h3 className="text-lg font-semibold">1. Index Overview</h3>
                    <p className="text-muted-foreground">
                      The {config.name} ({config.shortName}) is a rules-based, equal-weight index
                      designed to track the performance of publicly traded, VC-backed, technology-enabled
                      companies with Indian origins or significant Indian operations.
                    </p>
                  </section>

                  <section>
                    <h3 className="text-lg font-semibold">2. Inception & Base Value</h3>
                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                      <li>Inception Date: January 2, 2023</li>
                      <li>Base Value: 100</li>
                    </ul>
                  </section>

                  <section>
                    <h3 className="text-lg font-semibold">3. Universe</h3>
                    <p className="text-muted-foreground">
                      The index universe consists of 46 VC-backed, publicly traded companies
                      across 7 verticals: Platforms, Consumer Brands, Fintech, B2B, BFSI,
                      Software, and Others.
                    </p>
                  </section>

                  <section>
                    <h3 className="text-lg font-semibold">4. Constituent Selection</h3>
                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                      <li>Constituents: Top 20 companies by market capitalization from the defined universe</li>
                      <li>Minimum 6 months of uninterrupted daily pricing history required</li>
                      <li>Market cap must sustain above historical 20th-rank threshold for 3 months</li>
                    </ul>
                  </section>

                  <section>
                    <h3 className="text-lg font-semibold">5. Rebalancing</h3>
                    <p className="text-muted-foreground">
                      The index is assessed daily (excluding weekends and market holidays).
                      New qualifiers replace smaller peers when eligibility criteria are met.
                    </p>
                  </section>

                  <section>
                    <h3 className="text-lg font-semibold">6. Index Calculation</h3>
                    <p className="text-muted-foreground">
                      The index value is computed as an equal-weighted average of normalized prices:
                    </p>
                    <div className="my-3 rounded-lg bg-muted p-4 font-mono text-sm">
                      Index = 100 × Average(Priceᵢₜₒₚₐⱼ / Priceᵢₜₒbₐₛₑ) for each constituent i
                    </div>
                  </section>

                  <section>
                    <h3 className="text-lg font-semibold">7. Data Sources & Updates</h3>
                    <p className="text-muted-foreground">
                      Price data is sourced from Yahoo Finance API with daily updates.
                      The dashboard supports manual refresh and caches data for 60 minutes.
                    </p>
                  </section>

                  <Separator className="my-6" />

                  <section className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950">
                    <h3 className="flex items-center gap-2 text-base font-semibold text-amber-800 dark:text-amber-200">
                      <Info className="h-4 w-4" />
                      Disclaimer
                    </h3>
                    <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">
                      This index is an informational and analytical construct designed for educational
                      and research purposes only. It is not investible and should not be construed as
                      investment advice. Past performance is not indicative of future results.
                      Always consult with qualified financial advisors before making investment decisions.
                    </p>
                  </section>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Company Drawer */}
      <CompanyDrawer
        company={selectedCompany}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
