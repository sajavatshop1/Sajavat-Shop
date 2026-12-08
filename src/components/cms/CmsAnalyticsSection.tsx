import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Globe,
  ShoppingBag,
  GitBranch,
  Gauge,
  Link2,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Monitor,
  Unplug
} from 'lucide-react';
import {
  AnalyticsDateRange,
  AnalyticsInsight,
  Ga4IntegrationStatus,
  PageSpeedReport
} from '../../types';

interface CmsAnalyticsSectionProps {
  authToken: string;
}

type AnalyticsSubTab = 'overview' | 'acquisition' | 'products' | 'journey' | 'technical' | 'ga4';

const CHART_COLORS = ['#800020', '#D4AF37', '#4A1D2B', '#A36A00', '#7C5A4F', '#C49A6C', '#2E2926'];

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return '0s';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export const CmsAnalyticsSection: React.FC<CmsAnalyticsSectionProps> = ({ authToken }) => {
  const [subTab, setSubTab] = useState<AnalyticsSubTab>('overview');
  const [range, setRange] = useState<AnalyticsDateRange>('7d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const [overview, setOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // PageSpeed Insights state
  const [psUrl, setPsUrl] = useState(() =>
    typeof window !== 'undefined' && !window.location.hostname.includes('localhost')
      ? window.location.origin
      : 'https://sajavat.shop'
  );
  const [psMobile, setPsMobile] = useState<PageSpeedReport | null>(null);
  const [psDesktop, setPsDesktop] = useState<PageSpeedReport | null>(null);
  const [psLoading, setPsLoading] = useState(false);

  // GA4 state
  const [ga4Status, setGa4Status] = useState<
    Ga4IntegrationStatus & { hasOAuthTokens?: boolean; redirectUri?: string }
  >({
    oauthConfigured: false,
    isConnected: false
  });
  const [ga4Properties, setGa4Properties] = useState<Array<{ propertyId: string; displayName: string; accountName: string }>>([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [ga4Busy, setGa4Busy] = useState(false);
  const [ga4Msg, setGa4Msg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ range });
      if (range === 'custom' && customStart) params.set('startDate', customStart);
      if (range === 'custom' && customEnd) params.set('endDate', customEnd);

      const res = await fetch(`/api/cms/analytics/overview?${params.toString()}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load analytics.');
      setOverview(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  }, [authToken, range, customStart, customEnd]);

  const loadGa4Status = useCallback(async () => {
    try {
      const res = await fetch('/api/cms/analytics/ga4/status', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (res.ok) {
        setGa4Status(data);
        if (data.propertyId) setSelectedPropertyId(data.propertyId);
      }
    } catch {}
  }, [authToken]);

  useEffect(() => {
    loadOverview();
    loadGa4Status();
  }, [loadOverview, loadGa4Status]);

  const runPageSpeedAudit = async () => {
    setPsLoading(true);
    try {
      const [mRes, dRes] = await Promise.all([
        fetch(`/api/cms/analytics/pagespeed?url=${encodeURIComponent(psUrl)}&strategy=mobile`, {
          headers: { Authorization: `Bearer ${authToken}` }
        }),
        fetch(`/api/cms/analytics/pagespeed?url=${encodeURIComponent(psUrl)}&strategy=desktop`, {
          headers: { Authorization: `Bearer ${authToken}` }
        })
      ]);
      const [mData, dData] = await Promise.all([mRes.json(), dRes.json()]);
      setPsMobile(mData);
      setPsDesktop(dData);
    } catch (err: any) {
      setPsMobile({
        url: psUrl,
        strategy: 'mobile',
        fetchedAt: new Date().toISOString(),
        performanceScore: null,
        lcpMs: null,
        inpMs: null,
        clsScore: null,
        fcpMs: null,
        ttfbMs: null,
        opportunities: [],
        error: err?.message || 'Failed to run PageSpeed audit.'
      });
    } finally {
      setPsLoading(false);
    }
  };

  const handleGa4Connect = async () => {
    setGa4Busy(true);
    setGa4Msg(null);
    try {
      const res = await fetch('/api/cms/analytics/ga4/auth-url', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || 'Unable to start Google OAuth flow.');
      window.location.href = data.url;
    } catch (err: any) {
      setGa4Msg({ type: 'error', text: err?.message || 'Failed to initialize Google OAuth.' });
      setGa4Busy(false);
    }
  };

  const handleLoadGa4Properties = async () => {
    setGa4Busy(true);
    setGa4Msg(null);
    try {
      const res = await fetch('/api/cms/analytics/ga4/properties', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load GA4 properties.');
      setGa4Properties(data.properties || []);
      if (data.properties?.length > 0 && !selectedPropertyId) {
        setSelectedPropertyId(data.properties[0].propertyId);
      }
    } catch (err: any) {
      setGa4Msg({ type: 'error', text: err?.message || 'Failed to fetch properties.' });
    } finally {
      setGa4Busy(false);
    }
  };

  const handleVerifyProperty = async () => {
    if (!selectedPropertyId) return;
    setGa4Busy(true);
    setGa4Msg(null);
    const matched = ga4Properties.find((p) => p.propertyId === selectedPropertyId);
    try {
      const res = await fetch('/api/cms/analytics/ga4/select-property', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
          propertyId: selectedPropertyId,
          propertyName: matched?.displayName || selectedPropertyId
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'GA4 verification failed.');
      setGa4Msg({ type: 'success', text: 'GA4 property verified and synced successfully.' });
      await loadGa4Status();
      await loadOverview();
    } catch (err: any) {
      setGa4Msg({ type: 'error', text: err?.message || 'Verification failed.' });
    } finally {
      setGa4Busy(false);
    }
  };

  const handleSyncGa4 = async () => {
    setGa4Busy(true);
    setGa4Msg(null);
    try {
      const res = await fetch('/api/cms/analytics/ga4/sync', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'GA4 sync failed.');
      setGa4Msg({ type: 'success', text: 'GA4 data synced.' });
      await loadGa4Status();
      await loadOverview();
    } catch (err: any) {
      setGa4Msg({ type: 'error', text: err?.message || 'GA4 sync failed.' });
    } finally {
      setGa4Busy(false);
    }
  };

  const handleDisconnectGa4 = async () => {
    setGa4Busy(true);
    try {
      await fetch('/api/cms/analytics/ga4/disconnect', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      setGa4Properties([]);
      setSelectedPropertyId('');
      setGa4Msg({ type: 'success', text: 'Google Analytics disconnected.' });
      await loadGa4Status();
      await loadOverview();
    } finally {
      setGa4Busy(false);
    }
  };

  const kpis = overview?.kpis;
  const trend: Array<{ date: string; sessions: number; pageViews: number; revenue: number }> =
    overview?.traffic?.trafficTrend || [];
  const channels: Array<{ channel: string; sessions: number; users: number }> =
    overview?.traffic?.channels || [];

  const kpiCards = kpis
    ? [
        { label: 'Total Users', value: kpis.totalUsers.value.toLocaleString('en-IN'), change: kpis.totalUsers.changePct },
        { label: 'New Users', value: kpis.newUsers.value.toLocaleString('en-IN'), change: kpis.newUsers.changePct },
        { label: 'Returning Users', value: kpis.returningUsers.value.toLocaleString('en-IN'), change: kpis.returningUsers.changePct },
        { label: 'Total Sessions', value: kpis.sessions.value.toLocaleString('en-IN'), change: kpis.sessions.changePct },
        { label: 'Page Views', value: kpis.pageViews.value.toLocaleString('en-IN'), change: kpis.pageViews.changePct },
        { label: 'Avg Engagement', value: formatDuration(kpis.avgEngagementSec.value), change: kpis.avgEngagementSec.changePct },
        { label: 'Bounce Rate', value: `${kpis.bounceRate.value}%`, change: kpis.bounceRate.changePct },
        { label: 'Add-to-Cart Events', value: kpis.addToCartEvents.value.toLocaleString('en-IN'), change: kpis.addToCartEvents.changePct },
        { label: 'Checkout Initiations', value: kpis.checkoutInitiations.value.toLocaleString('en-IN'), change: kpis.checkoutInitiations.changePct },
        { label: 'Completed Purchases', value: kpis.completedPurchases.value.toLocaleString('en-IN'), change: kpis.completedPurchases.changePct },
        { label: 'Total Revenue', value: `₹${kpis.totalRevenue.value.toLocaleString('en-IN')}`, change: kpis.totalRevenue.changePct },
        { label: 'Conversion Rate', value: `${kpis.conversionRate.value}%`, change: kpis.conversionRate.changePct }
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header + Date Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#E5DDD0] shadow-sm">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#800020] font-semibold">
            Intelligence &amp; Telemetry
          </p>
          <h2 className="text-2xl font-serif font-semibold text-[#1A1614] mt-0.5">
            Website Analytics &amp; Performance Dashboard
          </h2>
          <p className="text-xs text-[#5E5852] mt-1">
            First-party storefront behaviour combined with verified Sajavat orders, Core Web Vitals, and GA4.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'today', label: 'Today' },
              { id: '7d', label: 'Last 7 days' },
              { id: '30d', label: 'Last 30 days' },
              { id: '90d', label: 'Last 90 days' },
              { id: 'custom', label: 'Custom' }
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                range === r.id
                  ? 'bg-[#800020] text-white'
                  : 'bg-[#FAF7F2] text-[#5E5852] border border-[#E5DDD0] hover:border-[#800020]/40'
              }`}
            >
              {r.label}
            </button>
          ))}

          {range === 'custom' && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-[#E5DDD0] text-xs"
              />
              <span className="text-xs text-[#5E5852]">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-[#E5DDD0] text-xs"
              />
            </div>
          )}

          <button
            type="button"
            onClick={loadOverview}
            className="p-2 rounded-xl border border-[#E5DDD0] text-[#5E5852] hover:text-[#1A1614]"
            title="Refresh analytics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5DDD0] pb-3">
        {(
          [
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'acquisition', label: 'Traffic Acquisition', icon: Globe },
            { id: 'products', label: 'Product Performance', icon: ShoppingBag },
            { id: 'journey', label: 'Customer Journey', icon: GitBranch },
            { id: 'technical', label: 'Technical Performance', icon: Gauge },
            { id: 'ga4', label: 'Google Analytics Integration', icon: Link2 }
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#800020] text-white shadow-sm'
                  : 'bg-white text-[#5E5852] border border-[#E5DDD0] hover:border-[#800020]/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* 1. OVERVIEW */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {kpiCards.map((card) => (
              <div key={card.label} className="bg-white p-4 rounded-2xl border border-[#E5DDD0] shadow-sm">
                <p className="text-[11px] uppercase tracking-wider text-[#5E5852] font-medium">{card.label}</p>
                <p className="text-2xl font-serif font-semibold text-[#1A1614] mt-1">{card.value}</p>
                <div className="mt-1.5 flex items-center gap-1 text-[11px]">
                  {card.change === null ? (
                    <span className="text-[#5E5852]">No prior period baseline</span>
                  ) : (
                    <>
                      {card.change >= 0 ? (
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <TrendingDown className="w-3.5 h-3.5 text-red-600" />
                      )}
                      <span className={card.change >= 0 ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
                        {card.change > 0 ? `+${card.change}%` : `${card.change}%`}
                      </span>
                      <span className="text-[#5E5852]">vs prev. period</span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Line Chart: Traffic Trends */}
            <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-semibold text-base text-[#1A1614]">Traffic &amp; Page View Trend</h3>
                <span className="text-[11px] text-[#5E5852]">{trend.length} active days</span>
              </div>
              {trend.length === 0 ? (
                <p className="text-xs text-[#5E5852] py-12 text-center">
                  No traffic events recorded in this date window yet.
                </p>
              ) : (
                <SimpleLineChart data={trend} />
              )}
            </div>

            {/* Donut Chart: Traffic Distribution */}
            <div className="bg-white p-5 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-3">
              <h3 className="font-serif font-semibold text-base text-[#1A1614]">Traffic Distribution</h3>
              {channels.length === 0 ? (
                <p className="text-xs text-[#5E5852] py-12 text-center">No channel sessions recorded yet.</p>
              ) : (
                <SimpleDonutChart data={channels} />
              )}
            </div>
          </div>

          {/* Actionable Insights */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              <h3 className="font-serif font-semibold text-lg text-[#1A1614]">Actionable Insights</h3>
            </div>
            {(overview?.insights || []).length === 0 ? (
              <p className="text-xs text-[#5E5852] py-4">
                No anomalies or conversion bottlenecks detected yet. As storefront traffic and checkout activity accumulate, data-backed recommendations will appear here automatically.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(overview.insights as AnalyticsInsight[]).map((ins) => (
                  <div
                    key={ins.id}
                    className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] space-y-1.5"
                  >
                    <div className="flex items-center gap-2">
                      <AlertTriangle
                        className={`w-4 h-4 ${ins.severity === 'warning' ? 'text-[#800020]' : 'text-[#D4AF37]'}`}
                      />
                      <span className="text-xs font-semibold text-[#1A1614]">{ins.title}</span>
                    </div>
                    <p className="text-xs text-[#5E5852] leading-relaxed">{ins.description}</p>
                    {ins.actionLabel && (
                      <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#800020] pt-1">
                        Suggested action: {ins.actionLabel}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. TRAFFIC ACQUISITION */}
      {subTab === 'acquisition' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4">
            <h3 className="font-serif font-semibold text-base text-[#1A1614]">Sessions by Acquisition Channel</h3>
            {channels.length === 0 ? (
              <p className="text-xs text-[#5E5852] py-8 text-center">No acquisition sessions recorded in this period.</p>
            ) : (
              <div className="space-y-3">
                {channels.map((ch, idx) => {
                  const max = Math.max(...channels.map((c) => c.sessions), 1);
                  const pct = Math.round((ch.sessions / max) * 100);
                  return (
                    <div key={ch.channel} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#1A1614]">{ch.channel}</span>
                        <span className="text-[#5E5852] font-mono">
                          {ch.sessions} sessions · {ch.users} users
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#FAF7F2] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5DDD0]">
                <h3 className="font-serif font-semibold text-base text-[#1A1614]">Top Source / Medium</h3>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-[#5E5852] uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-2.5">Source / Medium</th>
                    <th className="px-4 py-2.5 text-right">Sessions</th>
                    <th className="px-4 py-2.5 text-right">Users</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DDD0]">
                  {(overview?.traffic?.sourceMedium || []).length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-[#5E5852]">
                        No source/medium data yet.
                      </td>
                    </tr>
                  ) : (
                    overview.traffic.sourceMedium.map((sm: any) => (
                      <tr key={sm.sourceMedium}>
                        <td className="px-4 py-2.5 font-medium">{sm.sourceMedium}</td>
                        <td className="px-4 py-2.5 text-right font-mono">{sm.sessions}</td>
                        <td className="px-4 py-2.5 text-right font-mono">{sm.users}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5DDD0]">
                <h3 className="font-serif font-semibold text-base text-[#1A1614]">UTM Campaign Performance</h3>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-[#5E5852] uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-2.5">Campaign</th>
                    <th className="px-4 py-2.5">Source / Medium</th>
                    <th className="px-4 py-2.5 text-right">Sessions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DDD0]">
                  {(overview?.traffic?.utmCampaigns || []).length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-[#5E5852]">
                        No UTM-tagged visits recorded yet.
                      </td>
                    </tr>
                  ) : (
                    overview.traffic.utmCampaigns.map((u: any) => (
                      <tr key={u.campaign}>
                        <td className="px-4 py-2.5 font-semibold text-[#800020]">{u.campaign}</td>
                        <td className="px-4 py-2.5 text-[#5E5852]">{u.source} / {u.medium}</td>
                        <td className="px-4 py-2.5 text-right font-mono">{u.sessions}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. PRODUCT & CATEGORY PERFORMANCE */}
      {subTab === 'products' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-sm overflow-x-auto">
            <div className="px-5 py-4 border-b border-[#E5DDD0]">
              <h3 className="font-serif font-semibold text-base text-[#1A1614]">
                Product Performance (Views, Carts &amp; Verified Orders)
              </h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-[#5E5852] uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Views</th>
                  <th className="px-4 py-3 text-right">Add to Cart</th>
                  <th className="px-4 py-3 text-right">Units Sold</th>
                  <th className="px-4 py-3 text-right">Conv. Rate</th>
                  <th className="px-4 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DDD0]">
                {(overview?.products?.topViewed || []).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-[#5E5852]">
                      No product view or order data recorded in this period yet.
                    </td>
                  </tr>
                ) : (
                  overview.products.topViewed.map((p: any) => (
                    <tr key={p.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-4 py-3 font-semibold text-[#1A1614]">{p.name}</td>
                      <td className="px-4 py-3 text-[#5E5852]">{p.category}</td>
                      <td className="px-4 py-3 text-right font-mono">{p.views}</td>
                      <td className="px-4 py-3 text-right font-mono">{p.addToCarts}</td>
                      <td className="px-4 py-3 text-right font-mono">{p.unitsSold}</td>
                      <td className="px-4 py-3 text-right font-mono">{p.conversionRate}%</td>
                      <td className="px-4 py-3 text-right font-semibold text-[#800020]">
                        ₹{Number(p.revenue || 0).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-sm overflow-x-auto">
            <div className="px-5 py-4 border-b border-[#E5DDD0]">
              <h3 className="font-serif font-semibold text-base text-[#1A1614]">Category-Wise Performance</h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-[#5E5852] uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Views</th>
                  <th className="px-4 py-3 text-right">Add to Cart</th>
                  <th className="px-4 py-3 text-right">ATC Rate</th>
                  <th className="px-4 py-3 text-right">Units Sold</th>
                  <th className="px-4 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DDD0]">
                {(overview?.products?.categoryPerformance || []).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-[#5E5852]">
                      No category activity recorded yet.
                    </td>
                  </tr>
                ) : (
                  overview.products.categoryPerformance.map((c: any) => (
                    <tr key={c.category}>
                      <td className="px-4 py-3 font-semibold text-[#1A1614]">{c.category}</td>
                      <td className="px-4 py-3 text-right font-mono">{c.views}</td>
                      <td className="px-4 py-3 text-right font-mono">{c.addToCarts}</td>
                      <td className="px-4 py-3 text-right font-mono">{c.addToCartRate}%</td>
                      <td className="px-4 py-3 text-right font-mono">{c.unitsSold}</td>
                      <td className="px-4 py-3 text-right font-semibold text-[#800020]">
                        ₹{Number(c.revenue || 0).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. CUSTOMER JOURNEY & FUNNEL */}
      {subTab === 'journey' && (
        <div className="space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4">
            <h3 className="font-serif font-semibold text-lg text-[#1A1614]">
              Conversion Funnel: Visit → Product View → Cart → Checkout → Purchase
            </h3>
            <div className="space-y-3">
              {(overview?.journey?.funnel || []).map((stage: any, idx: number) => {
                const max = Math.max(overview?.journey?.funnel?.[0]?.users || 0, 1);
                const widthPct = Math.max(6, Math.round((stage.users / max) * 100));
                return (
                  <div key={stage.stage} className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between text-xs">
                      <span className="font-semibold text-[#1A1614]">
                        {idx + 1}. {stage.stage}
                      </span>
                      <span className="font-mono text-[#5E5852]">
                        {stage.users} sessions · {stage.conversionPct}% of visits
                        {idx > 0 && ` · ${stage.dropOffPct}% drop-off`}
                      </span>
                    </div>
                    <div className="h-7 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] overflow-hidden">
                      <div
                        className="h-full rounded-xl flex items-center px-3 text-[11px] font-semibold text-white transition-all"
                        style={{
                          width: `${stage.users === 0 ? 0 : widthPct}%`,
                          backgroundColor: CHART_COLORS[idx % CHART_COLORS.length]
                        }}
                      >
                        {stage.users > 0 ? stage.users : ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5DDD0] shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5DDD0]">
                <h3 className="font-serif font-semibold text-base text-[#1A1614]">Top Visited Pages</h3>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-[#5E5852] uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-2.5">Page Path</th>
                    <th className="px-4 py-2.5 text-right">Views</th>
                    <th className="px-4 py-2.5 text-right">Sessions</th>
                    <th className="px-4 py-2.5 text-right">Avg Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DDD0]">
                  {(overview?.journey?.topPages || []).length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-[#5E5852]">
                        No page view telemetry recorded yet.
                      </td>
                    </tr>
                  ) : (
                    overview.journey.topPages.map((pg: any) => (
                      <tr key={pg.path}>
                        <td className="px-4 py-2.5 font-mono text-[#1A1614]">{pg.path}</td>
                        <td className="px-4 py-2.5 text-right font-mono">{pg.views}</td>
                        <td className="px-4 py-2.5 text-right font-mono">{pg.uniqueSessions}</td>
                        <td className="px-4 py-2.5 text-right font-mono">{formatDuration(pg.avgEngagementSec)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-3">
                <h3 className="font-serif font-semibold text-base text-[#1A1614]">Device Breakdown</h3>
                {(overview?.journey?.devices || []).length === 0 ? (
                  <p className="text-xs text-[#5E5852]">No device sessions recorded.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {overview.journey.devices.map((d: any) => (
                      <div key={d.device} className="flex justify-between p-2.5 rounded-xl bg-[#FAF7F2]">
                        <span className="capitalize font-medium">{d.device}</span>
                        <span className="font-mono font-semibold">{d.sessions} sessions</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white p-5 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-3">
                <h3 className="font-serif font-semibold text-base text-[#1A1614]">Geographic Breakdown</h3>
                {(overview?.journey?.geo || []).length === 0 ? (
                  <p className="text-xs text-[#5E5852]">No location data recorded.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {overview.journey.geo.map((g: any) => (
                      <div key={g.location} className="flex justify-between p-2.5 rounded-xl bg-[#FAF7F2]">
                        <span className="font-medium">{g.location}</span>
                        <span className="font-mono font-semibold">{g.sessions}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. TECHNICAL PERFORMANCE (REAL PAGESPEED INSIGHTS) */}
      {subTab === 'technical' && (
        <div className="space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <label className="block text-[11px] uppercase tracking-wider text-[#5E5852] font-semibold mb-1">
                  Target URL for Google PageSpeed Insights Audit
                </label>
                <input
                  type="url"
                  value={psUrl}
                  onChange={(e) => setPsUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD0] text-xs font-mono"
                  placeholder="https://sajavat.shop"
                />
              </div>
              <button
                type="button"
                disabled={psLoading}
                onClick={runPageSpeedAudit}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-medium disabled:opacity-50"
              >
                <Gauge className={`w-4 h-4 ${psLoading ? 'animate-spin' : ''}`} />
                {psLoading ? 'Auditing Core Web Vitals...' : 'Run Live PageSpeed Audit'}
              </button>
            </div>
            <p className="text-[11px] text-[#5E5852]">
              Uses the official Google PageSpeed Insights v5 API (Lighthouse) to measure real Mobile &amp; Desktop Core Web Vitals (LCP, INP/TBT, CLS).
            </p>
          </div>

          {(psMobile || psDesktop) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[
                { title: 'Mobile Experience', icon: Smartphone, report: psMobile },
                { title: 'Desktop Experience', icon: Monitor, report: psDesktop }
              ].map(({ title, icon: Icon, report }) => (
                <div key={title} className="bg-white p-5 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-[#800020]" />
                      <h3 className="font-serif font-semibold text-base text-[#1A1614]">{title}</h3>
                    </div>
                    {report?.performanceScore != null && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FAF7F2] border border-[#D4AF37] text-[#800020]">
                        Score: {report.performanceScore}/100
                      </span>
                    )}
                  </div>

                  {report?.error ? (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                      {report.error}
                    </div>
                  ) : report ? (
                    <>
                      <div className="grid grid-cols-3 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
                          <p className="text-[10px] text-[#5E5852] uppercase">LCP</p>
                          <p className="text-lg font-mono font-semibold text-[#1A1614]">
                            {report.lcpMs != null ? `${(report.lcpMs / 1000).toFixed(2)}s` : 'N/A'}
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
                          <p className="text-[10px] text-[#5E5852] uppercase">INP / TBT</p>
                          <p className="text-lg font-mono font-semibold text-[#1A1614]">
                            {report.inpMs != null ? `${report.inpMs}ms` : 'N/A'}
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
                          <p className="text-[10px] text-[#5E5852] uppercase">CLS</p>
                          <p className="text-lg font-mono font-semibold text-[#1A1614]">
                            {report.clsScore != null ? report.clsScore : 'N/A'}
                          </p>
                        </div>
                      </div>

                      {report.opportunities.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E5852]">
                            Optimization Opportunities
                          </p>
                          {report.opportunities.map((opp) => (
                            <div key={opp.id} className="flex justify-between text-xs p-2 rounded-lg bg-[#FAF7F2]">
                              <span className="text-[#1A1614]">{opp.title}</span>
                              <span className="font-mono text-[#800020]">{opp.displayValue}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. GOOGLE ANALYTICS 4 INTEGRATION */}
      {subTab === 'ga4' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5DDD0] pb-4">
            <div>
              <h3 className="font-serif font-semibold text-lg text-[#1A1614]">
                Google Analytics 4 (OAuth 2.0 &amp; Data API)
              </h3>
              <p className="text-xs text-[#5E5852]">
                Secure server-side integration. Tokens and secrets are never exposed to the browser.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                ga4Status.isConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-700'
              }`}
            >
              {ga4Status.isConnected ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              {ga4Status.isConnected ? 'Verified & Connected' : 'Not Connected'}
            </span>
          </div>

          {ga4Msg && (
            <div
              className={`p-3 rounded-xl text-xs border ${
                ga4Msg.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {ga4Msg.text}
            </div>
          )}

          {ga4Status.lastError && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Last GA4 API notice: {ga4Status.lastError}
            </div>
          )}

          {!ga4Status.oauthConfigured && (
            <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] text-xs text-[#4A443F] space-y-1">
              <p className="font-semibold text-[#800020]">Server OAuth Configuration Required</p>
              <p>
                Configure <code className="font-mono">GOOGLE_CLIENT_ID</code> and{' '}
                <code className="font-mono">GOOGLE_CLIENT_SECRET</code> in your server environment variables to enable Google OAuth 2.0 sign-in for GA4.
              </p>
            </div>
          )}

          {ga4Status.redirectUri && (
            <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] text-xs text-[#4A443F] space-y-1.5">
              <p className="font-semibold text-[#1A1614]">
                Authorized Redirect URI (Add this exact URL in Google Cloud Console → OAuth 2.0 Client)
              </p>
              <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-[#E5DDD0]">
                <code className="font-mono text-[11px] text-[#800020] break-all">{ga4Status.redirectUri}</code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(ga4Status.redirectUri || '').catch(() => {});
                    setGa4Msg({ type: 'success', text: 'Redirect URI copied to clipboard.' });
                  }}
                  className="px-2.5 py-1 rounded border border-[#E5DDD0] text-[11px] font-medium hover:border-[#800020]"
                >
                  Copy
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={ga4Busy || !ga4Status.oauthConfigured}
              onClick={handleGa4Connect}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-medium disabled:opacity-50"
            >
              <Link2 className="w-4 h-4" />
              {ga4Status.hasOAuthTokens ? 'Reconnect Google Account' : 'Connect Google Account'}
            </button>

            {ga4Status.hasOAuthTokens && (
              <button
                type="button"
                disabled={ga4Busy}
                onClick={handleLoadGa4Properties}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5DDD0] text-xs font-medium"
              >
                Load GA4 Properties
              </button>
            )}

            {ga4Status.isConnected && (
              <>
                <button
                  type="button"
                  disabled={ga4Busy}
                  onClick={handleSyncGa4}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#800020] text-[#800020] text-xs font-medium"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${ga4Busy ? 'animate-spin' : ''}`} />
                  Sync Now
                </button>
                <button
                  type="button"
                  disabled={ga4Busy}
                  onClick={handleDisconnectGa4}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 text-red-700 text-xs font-medium"
                >
                  <Unplug className="w-3.5 h-3.5" />
                  Disconnect
                </button>
              </>
            )}
          </div>

          {ga4Properties.length > 0 && (
            <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] flex flex-col sm:flex-row sm:items-center gap-3">
              <select
                value={selectedPropertyId}
                onChange={(e) => setSelectedPropertyId(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-[#E5DDD0] bg-white text-xs"
              >
                {ga4Properties.map((prop) => (
                  <option key={prop.propertyId} value={prop.propertyId}>
                    {prop.displayName} ({prop.accountName} · ID: {prop.propertyId})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={ga4Busy || !selectedPropertyId}
                onClick={handleVerifyProperty}
                className="px-4 py-2 rounded-xl bg-[#800020] text-white text-xs font-medium"
              >
                Verify &amp; Connect Property
              </button>
            </div>
          )}

          {ga4Status.isConnected && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-2">
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
                <p className="text-[10px] uppercase text-[#5E5852]">Google Account</p>
                <p className="font-medium text-[#1A1614] mt-0.5">{ga4Status.googleEmail || 'Connected'}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
                <p className="text-[10px] uppercase text-[#5E5852]">GA4 Property</p>
                <p className="font-medium text-[#1A1614] mt-0.5">
                  {ga4Status.propertyName || ga4Status.propertyId}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
                <p className="text-[10px] uppercase text-[#5E5852]">Last Synced</p>
                <p className="font-medium text-[#1A1614] mt-0.5">
                  {ga4Status.lastSyncedAt ? new Date(ga4Status.lastSyncedAt).toLocaleString() : 'Never'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Lightweight SVG Line Chart (no extra dependencies)
const SimpleLineChart: React.FC<{
  data: Array<{ date: string; sessions: number; pageViews: number }>;
}> = ({ data }) => {
  const width = 640;
  const height = 200;
  const pad = 24;
  const maxVal = Math.max(...data.map((d) => Math.max(d.sessions, d.pageViews)), 1);

  const buildPoints = (key: 'sessions' | 'pageViews') =>
    data
      .map((d, i) => {
        const x = data.length === 1 ? width / 2 : pad + (i / (data.length - 1)) * (width - pad * 2);
        const y = height - pad - (d[key] / maxVal) * (height - pad * 2);
        return `${x},${y}`;
      })
      .join(' ');

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
        <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="#E5DDD0" strokeWidth="1" />
        <polyline fill="none" stroke="#D4AF37" strokeWidth="2.5" points={buildPoints('pageViews')} />
        <polyline fill="none" stroke="#800020" strokeWidth="2.5" points={buildPoints('sessions')} />
      </svg>
      <div className="flex items-center justify-between text-[11px] text-[#5E5852]">
        <span>{data[0]?.date}</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#800020]" /> Sessions
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" /> Page Views
          </span>
        </div>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
};

// Lightweight SVG Donut Chart
const SimpleDonutChart: React.FC<{
  data: Array<{ channel: string; sessions: number }>;
}> = ({ data }) => {
  const total = Math.max(
    data.reduce((s, d) => s + d.sessions, 0),
    1
  );
  let cumulative = 0;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col items-center gap-4">
      <svg viewBox="0 0 160 160" className="w-36 h-36 -rotate-90">
        {data.map((d, i) => {
          const pct = d.sessions / total;
          const dash = pct * circumference;
          const offset = -cumulative * circumference;
          cumulative += pct;
          return (
            <circle
              key={d.channel}
              cx="80"
              cy="80"
              r={radius}
              fill="transparent"
              stroke={CHART_COLORS[i % CHART_COLORS.length]}
              strokeWidth="22"
              strokeDasharray={`${dash} ${circumference}`}
              strokeDashoffset={offset}
            />
          );
        })}
      </svg>
      <div className="w-full space-y-1.5 text-xs">
        {data.map((d, i) => (
          <div key={d.channel} className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-[#1A1614]">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
              {d.channel}
            </span>
            <span className="font-mono text-[#5E5852]">
              {d.sessions} ({Math.round((d.sessions / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
