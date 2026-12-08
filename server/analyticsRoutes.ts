import { Router, Request, Response } from 'express';
import { createAdminClient as createSupabaseAdmin } from '../utils/supabase/server.js';

interface AnalyticsRouterDeps {
  authenticateAdmin: (req: any, res: Response, next: () => void) => void;
  getProducts: () => any[];
  getOrders: () => any[];
}

const VALID_ANALYTICS_EVENTS = new Set([
  'page_view',
  'product_view',
  'add_to_cart',
  'begin_checkout',
  'purchase',
  'engagement'
]);

function pctChange(current: number, previous: number): number | null {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function classifyChannel(utmSource?: string | null, utmMedium?: string | null, referrer?: string | null): string {
  const src = (utmSource || '').toLowerCase();
  const med = (utmMedium || '').toLowerCase();
  const ref = (referrer || '').toLowerCase();

  if (med.includes('email') || src.includes('newsletter') || src.includes('klaviyo') || src.includes('mail')) {
    return 'Email Campaigns';
  }
  if (med === 'cpc' || med === 'ppc' || med === 'paidsearch' || med.includes('paid_search')) {
    return 'Paid Search';
  }
  if (med.includes('paid_social') || med === 'paidsocial' || (med === 'cpc' && /(instagram|facebook|meta|pinterest|youtube)/.test(src))) {
    return 'Paid Social';
  }
  if (
    med === 'social' ||
    med === 'organic_social' ||
    /(instagram\.com|facebook\.com|t\.co|twitter\.com|pinterest\.com|youtube\.com|linkedin\.com)/.test(ref) ||
    /(instagram|facebook|pinterest|youtube)/.test(src)
  ) {
    return 'Organic Social';
  }
  if (
    med === 'organic' ||
    /(google\.|bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org)/.test(ref) ||
    src === 'google' ||
    src === 'bing'
  ) {
    return 'Organic Search';
  }
  if (ref && !ref.includes('sajavat') && !ref.includes('localhost')) {
    return 'Referral';
  }
  return 'Direct';
}

function computeDateWindows(range: string, customStart?: string, customEnd?: string) {
  const now = new Date();
  let currentEnd = new Date(now);
  let currentStart = new Date(now);

  if (range === 'today') {
    currentStart.setHours(0, 0, 0, 0);
  } else if (range === '30d') {
    currentStart.setDate(currentStart.getDate() - 30);
  } else if (range === '90d') {
    currentStart.setDate(currentStart.getDate() - 90);
  } else if (range === 'custom' && customStart) {
    const parsedStart = new Date(customStart);
    const parsedEnd = customEnd ? new Date(customEnd) : new Date(now);
    if (!Number.isNaN(parsedStart.getTime())) currentStart = parsedStart;
    if (!Number.isNaN(parsedEnd.getTime())) {
      parsedEnd.setHours(23, 59, 59, 999);
      currentEnd = parsedEnd;
    }
  } else {
    // default 7d
    currentStart.setDate(currentStart.getDate() - 7);
  }

  const durationMs = Math.max(24 * 60 * 60 * 1000, currentEnd.getTime() - currentStart.getTime());
  const prevEnd = new Date(currentStart.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - durationMs);

  return { currentStart, currentEnd, prevStart, prevEnd };
}

async function refreshGa4AccessToken(integration: any, supabase: any): Promise<string | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  if (!integration?.refresh_token || !clientId || !clientSecret) {
    return integration?.access_token || null;
  }

  const expiresAt = integration.token_expires_at ? new Date(integration.token_expires_at).getTime() : 0;
  if (integration.access_token && expiresAt > Date.now() + 60_000) {
    return integration.access_token;
  }

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: integration.refresh_token,
      grant_type: 'refresh_token'
    })
  });

  const data: any = await res.json();
  if (!res.ok || !data.access_token) {
    await supabase
      .from('analytics_integrations')
      .update({
        is_connected: false,
        last_error: data?.error_description || data?.error || 'Google OAuth token expired. Please reconnect.',
        updated_at: new Date().toISOString()
      })
      .eq('id', 'ga4');
    return null;
  }

  const newExpiry = new Date(Date.now() + (Number(data.expires_in || 3600) * 1000)).toISOString();
  await supabase
    .from('analytics_integrations')
    .update({
      access_token: data.access_token,
      token_expires_at: newExpiry,
      last_error: null,
      updated_at: new Date().toISOString()
    })
    .eq('id', 'ga4');

  return data.access_token;
}

async function fetchGa4Report(accessToken: string, propertyId: string) {
  const cleanProperty = propertyId.startsWith('properties/') ? propertyId : `properties/${propertyId}`;
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/${cleanProperty}:runReport`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
      metrics: [
        { name: 'totalUsers' },
        { name: 'newUsers' },
        { name: 'sessions' },
        { name: 'screenPageViews' },
        { name: 'averageSessionDuration' },
        { name: 'bounceRate' },
        { name: 'ecommercePurchases' },
        { name: 'purchaseRevenue' }
      ]
    })
  });

  const data: any = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `GA4 Data API returned HTTP ${res.status}`);
  }

  const row = data?.rows?.[0]?.metricValues || [];
  return {
    totalUsers: Number(row[0]?.value || 0),
    newUsers: Number(row[1]?.value || 0),
    sessions: Number(row[2]?.value || 0),
    pageViews: Number(row[3]?.value || 0),
    avgSessionDurationSec: Math.round(Number(row[4]?.value || 0)),
    bounceRatePct: Number((Number(row[5]?.value || 0) * 100).toFixed(1)),
    purchases: Number(row[6]?.value || 0),
    revenue: Math.round(Number(row[7]?.value || 0))
  };
}

export function createAnalyticsRouter({ authenticateAdmin, getProducts, getOrders }: AnalyticsRouterDeps) {
  const router = Router();

  // Public: Asynchronous Storefront Analytics Tracking
  router.post('/api/analytics/track', async (req: Request, res: Response) => {
    const body = req.body || {};
    const {
      eventName,
      visitorId,
      sessionId,
      pagePath,
      pageTitle,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      deviceType,
      country,
      city,
      productId,
      productName,
      category,
      revenue,
      orderId,
      engagementMs,
      isNewVisitor
    } = body;

    if (!VALID_ANALYTICS_EVENTS.has(eventName) || !visitorId || !sessionId) {
      return res.status(400).json({ error: 'Invalid analytics event payload.' });
    }

    const supabase = createSupabaseAdmin();
    if (!supabase) {
      return res.status(202).json({ accepted: true, persisted: false });
    }

    try {
      await supabase.from('analytics_events').insert({
        event_name: eventName,
        visitor_id: String(visitorId).slice(0, 120),
        session_id: String(sessionId).slice(0, 120),
        page_path: typeof pagePath === 'string' ? pagePath.slice(0, 255) : '/',
        page_title: typeof pageTitle === 'string' ? pageTitle.slice(0, 200) : null,
        referrer: typeof referrer === 'string' ? referrer.slice(0, 300) : null,
        utm_source: typeof utmSource === 'string' ? utmSource.slice(0, 100) : null,
        utm_medium: typeof utmMedium === 'string' ? utmMedium.slice(0, 100) : null,
        utm_campaign: typeof utmCampaign === 'string' ? utmCampaign.slice(0, 120) : null,
        device_type: deviceType === 'mobile' || deviceType === 'tablet' ? deviceType : 'desktop',
        country: typeof country === 'string' ? country.slice(0, 80) : null,
        city: typeof city === 'string' ? city.slice(0, 80) : null,
        product_id: typeof productId === 'string' ? productId.slice(0, 120) : null,
        product_name: typeof productName === 'string' ? productName.slice(0, 200) : null,
        category: typeof category === 'string' ? category.slice(0, 80) : null,
        revenue: Number.isFinite(Number(revenue)) ? Math.max(0, Number(revenue)) : 0,
        order_id: typeof orderId === 'string' ? orderId.slice(0, 120) : null,
        engagement_ms: Number.isFinite(Number(engagementMs)) ? Math.max(0, Math.floor(Number(engagementMs))) : 0,
        is_new_visitor: Boolean(isNewVisitor)
      });
      res.status(202).json({ accepted: true, persisted: true });
    } catch (err: any) {
      res.status(500).json({ error: err?.message || 'Failed to record analytics event.' });
    }
  });

  // Admin: Full Analytics Overview (Real first-party events + Sajavat Orders + Verified GA4 if connected)
  router.get('/api/cms/analytics/overview', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { range = '7d', startDate, endDate } = req.query as Record<string, string>;
    const { currentStart, currentEnd, prevStart, prevEnd } = computeDateWindows(range, startDate, endDate);

    try {
      const [{ data: eventRows }, { data: promoRows }, { data: ga4Row }, { data: dbOrders }] = await Promise.all([
        supabase
          .from('analytics_events')
          .select('*')
          .gte('created_at', prevStart.toISOString())
          .lte('created_at', currentEnd.toISOString())
          .order('created_at', { ascending: true }),
        supabase
          .from('promo_events')
          .select('*')
          .gte('created_at', currentStart.toISOString())
          .lte('created_at', currentEnd.toISOString()),
        supabase.from('analytics_integrations').select('*').eq('id', 'ga4').maybeSingle(),
        supabase.from('orders').select('*')
      ]);

      const allEvents = eventRows || [];
      const currentEvents = allEvents.filter((e) => {
        const ts = new Date(e.created_at).getTime();
        return ts >= currentStart.getTime() && ts <= currentEnd.getTime();
      });
      const prevEvents = allEvents.filter((e) => {
        const ts = new Date(e.created_at).getTime();
        return ts >= prevStart.getTime() && ts <= prevEnd.getTime();
      });

      // Merge in-memory orders + Supabase orders cleanly by order id
      const ordersById = new Map<string, any>();
      for (const o of getOrders()) ordersById.set(o.id, o);
      for (const row of dbOrders || []) {
        const mapped = row.data && typeof row.data === 'object' ? row.data : row;
        if (mapped?.id) ordersById.set(mapped.id, mapped);
      }
      const allOrders = Array.from(ordersById.values()).filter((o) => o.status !== 'Cancelled');

      const inWindowOrders = (start: Date, end: Date) =>
        allOrders.filter((o) => {
          const ts = new Date(o.createdAt || o.created_at || 0).getTime();
          return ts >= start.getTime() && ts <= end.getTime();
        });

      const currentOrders = inWindowOrders(currentStart, currentEnd);
      const prevOrders = inWindowOrders(prevStart, prevEnd);

      const summarizeWindow = (events: any[], orders: any[]) => {
        const visitors = new Set<string>();
        const newVisitors = new Set<string>();
        const sessions = new Set<string>();
        const sessionPageCounts = new Map<string, number>();
        const sessionEngagement = new Map<string, number>();
        let pageViews = 0;
        let addToCartEvents = 0;
        let checkoutInitiations = 0;

        for (const ev of events) {
          if (ev.visitor_id) visitors.add(ev.visitor_id);
          if (ev.is_new_visitor && ev.visitor_id) newVisitors.add(ev.visitor_id);
          if (ev.session_id) sessions.add(ev.session_id);
          if (ev.event_name === 'page_view') {
            pageViews += 1;
            if (ev.session_id) sessionPageCounts.set(ev.session_id, (sessionPageCounts.get(ev.session_id) || 0) + 1);
          } else if (ev.event_name === 'add_to_cart') {
            addToCartEvents += 1;
          } else if (ev.event_name === 'begin_checkout') {
            checkoutInitiations += 1;
          }
          if (ev.engagement_ms > 0 && ev.session_id) {
            sessionEngagement.set(ev.session_id, (sessionEngagement.get(ev.session_id) || 0) + Number(ev.engagement_ms));
          }
        }

        const singlePageSessions = Array.from(sessionPageCounts.values()).filter((c) => c <= 1).length;
        const bounceRate = sessions.size > 0 ? Number(((singlePageSessions / sessions.size) * 100).toFixed(1)) : 0;
        const totalEngMs = Array.from(sessionEngagement.values()).reduce((a, b) => a + b, 0);
        const avgEngagementSec = sessions.size > 0 ? Math.round(totalEngMs / sessions.size / 1000) : 0;

        const completedPurchases = orders.length;
        const totalRevenue = Math.round(orders.reduce((sum, o) => sum + Number(o.pricing?.total ?? o.total ?? 0), 0));
        const conversionRate = sessions.size > 0
          ? Number(((completedPurchases / sessions.size) * 100).toFixed(2))
          : 0;

        return {
          totalUsers: visitors.size,
          newUsers: newVisitors.size,
          returningUsers: Math.max(0, visitors.size - newVisitors.size),
          sessions: sessions.size,
          pageViews,
          avgEngagementSec,
          bounceRate,
          addToCartEvents,
          checkoutInitiations,
          completedPurchases,
          totalRevenue,
          conversionRate
        };
      };

      const cur = summarizeWindow(currentEvents, currentOrders);
      const prev = summarizeWindow(prevEvents, prevOrders);

      const kpis = {
        totalUsers: { value: cur.totalUsers, previousValue: prev.totalUsers, changePct: pctChange(cur.totalUsers, prev.totalUsers) },
        newUsers: { value: cur.newUsers, previousValue: prev.newUsers, changePct: pctChange(cur.newUsers, prev.newUsers) },
        returningUsers: { value: cur.returningUsers, previousValue: prev.returningUsers, changePct: pctChange(cur.returningUsers, prev.returningUsers) },
        sessions: { value: cur.sessions, previousValue: prev.sessions, changePct: pctChange(cur.sessions, prev.sessions) },
        pageViews: { value: cur.pageViews, previousValue: prev.pageViews, changePct: pctChange(cur.pageViews, prev.pageViews) },
        avgEngagementSec: { value: cur.avgEngagementSec, previousValue: prev.avgEngagementSec, changePct: pctChange(cur.avgEngagementSec, prev.avgEngagementSec) },
        bounceRate: { value: cur.bounceRate, previousValue: prev.bounceRate, changePct: pctChange(cur.bounceRate, prev.bounceRate) },
        addToCartEvents: { value: cur.addToCartEvents, previousValue: prev.addToCartEvents, changePct: pctChange(cur.addToCartEvents, prev.addToCartEvents) },
        checkoutInitiations: { value: cur.checkoutInitiations, previousValue: prev.checkoutInitiations, changePct: pctChange(cur.checkoutInitiations, prev.checkoutInitiations) },
        completedPurchases: { value: cur.completedPurchases, previousValue: prev.completedPurchases, changePct: pctChange(cur.completedPurchases, prev.completedPurchases) },
        totalRevenue: { value: cur.totalRevenue, previousValue: prev.totalRevenue, changePct: pctChange(cur.totalRevenue, prev.totalRevenue) },
        conversionRate: { value: cur.conversionRate, previousValue: prev.conversionRate, changePct: pctChange(cur.conversionRate, prev.conversionRate) }
      };

      // Traffic & Acquisition Breakdown
      const channelMap = new Map<string, { channel: string; sessions: Set<string>; users: Set<string>; conversions: number; revenue: number }>();
      const sourceMediumMap = new Map<string, { sourceMedium: string; sessions: Set<string>; users: Set<string> }>();
      const utmMap = new Map<string, { campaign: string; source: string; medium: string; sessions: Set<string> }>();
      const trendMap = new Map<string, { date: string; sessions: Set<string>; pageViews: number; revenue: number }>();

      const sessionChannel = new Map<string, string>();
      for (const ev of currentEvents) {
        const channel = classifyChannel(ev.utm_source, ev.utm_medium, ev.referrer);
        if (ev.session_id && !sessionChannel.has(ev.session_id)) {
          sessionChannel.set(ev.session_id, channel);
        }
        let chBucket = channelMap.get(channel);
        if (!chBucket) {
          chBucket = { channel, sessions: new Set(), users: new Set(), conversions: 0, revenue: 0 };
          channelMap.set(channel, chBucket);
        }
        if (ev.session_id) chBucket.sessions.add(ev.session_id);
        if (ev.visitor_id) chBucket.users.add(ev.visitor_id);

        const smKey = `${ev.utm_source || (ev.referrer ? new URL(ev.referrer.startsWith('http') ? ev.referrer : `https://${ev.referrer}`).hostname : '(direct)')} / ${ev.utm_medium || '(none)'}`;
        let smBucket = sourceMediumMap.get(smKey);
        if (!smBucket) {
          smBucket = { sourceMedium: smKey, sessions: new Set(), users: new Set() };
          sourceMediumMap.set(smKey, smBucket);
        }
        if (ev.session_id) smBucket.sessions.add(ev.session_id);
        if (ev.visitor_id) smBucket.users.add(ev.visitor_id);

        if (ev.utm_campaign) {
          let uBucket = utmMap.get(ev.utm_campaign);
          if (!uBucket) {
            uBucket = { campaign: ev.utm_campaign, source: ev.utm_source || '-', medium: ev.utm_medium || '-', sessions: new Set() };
            utmMap.set(ev.utm_campaign, uBucket);
          }
          if (ev.session_id) uBucket.sessions.add(ev.session_id);
        }

        const dayKey = new Date(ev.created_at).toISOString().slice(0, 10);
        let tBucket = trendMap.get(dayKey);
        if (!tBucket) {
          tBucket = { date: dayKey, sessions: new Set(), pageViews: 0, revenue: 0 };
          trendMap.set(dayKey, tBucket);
        }
        if (ev.session_id) tBucket.sessions.add(ev.session_id);
        if (ev.event_name === 'page_view') tBucket.pageViews += 1;
      }

      for (const ord of currentOrders) {
        const dayKey = new Date(ord.createdAt || ord.created_at || Date.now()).toISOString().slice(0, 10);
        const tBucket = trendMap.get(dayKey) || { date: dayKey, sessions: new Set(), pageViews: 0, revenue: 0 };
        tBucket.revenue += Number(ord.pricing?.total ?? ord.total ?? 0);
        trendMap.set(dayKey, tBucket);
      }

      const channels = Array.from(channelMap.values())
        .map((c) => ({ channel: c.channel, sessions: c.sessions.size, users: c.users.size }))
        .sort((a, b) => b.sessions - a.sessions);

      const sourceMedium = Array.from(sourceMediumMap.values())
        .map((s) => ({ sourceMedium: s.sourceMedium, sessions: s.sessions.size, users: s.users.size }))
        .sort((a, b) => b.sessions - a.sessions)
        .slice(0, 15);

      const utmCampaigns = Array.from(utmMap.values())
        .map((u) => ({ campaign: u.campaign, source: u.source, medium: u.medium, sessions: u.sessions.size }))
        .sort((a, b) => b.sessions - a.sessions);

      const trafficTrend = Array.from(trendMap.values())
        .map((t) => ({ date: t.date, sessions: t.sessions.size, pageViews: t.pageViews, revenue: Math.round(t.revenue) }))
        .sort((a, b) => a.date.localeCompare(b.date));

      // Product & Category Performance (Analytics + Real Sajavat Orders)
      const catalogById = new Map(getProducts().map((p) => [p.id, p]));
      const prodStats = new Map<string, { id: string; name: string; category: string; views: number; addToCarts: number; unitsSold: number; revenue: number }>();
      const catStats = new Map<string, { category: string; views: number; prevViews: number; addToCarts: number; unitsSold: number; revenue: number }>();

      const ensureProd = (id: string, fallbackName?: string, fallbackCat?: string) => {
        const p = catalogById.get(id);
        let entry = prodStats.get(id);
        if (!entry) {
          entry = {
            id,
            name: p?.name || fallbackName || id,
            category: p?.category || fallbackCat || 'uncategorized',
            views: 0,
            addToCarts: 0,
            unitsSold: 0,
            revenue: 0
          };
          prodStats.set(id, entry);
        }
        return entry;
      };

      const ensureCat = (cat: string) => {
        const key = cat || 'uncategorized';
        let entry = catStats.get(key);
        if (!entry) {
          entry = { category: key, views: 0, prevViews: 0, addToCarts: 0, unitsSold: 0, revenue: 0 };
          catStats.set(key, entry);
        }
        return entry;
      };

      for (const ev of currentEvents) {
        if (!ev.product_id) continue;
        const pEntry = ensureProd(ev.product_id, ev.product_name, ev.category);
        const cEntry = ensureCat(pEntry.category);
        if (ev.event_name === 'product_view') {
          pEntry.views += 1;
          cEntry.views += 1;
        } else if (ev.event_name === 'add_to_cart') {
          pEntry.addToCarts += 1;
          cEntry.addToCarts += 1;
        }
      }

      for (const ev of prevEvents) {
        if (ev.event_name === 'product_view' && ev.product_id) {
          const p = catalogById.get(ev.product_id);
          const cEntry = ensureCat(p?.category || ev.category || 'uncategorized');
          cEntry.prevViews += 1;
        }
      }

      for (const ord of currentOrders) {
        for (const item of ord.items || []) {
          const pid = item.productId || item.product?.id;
          if (!pid) continue;
          const pEntry = ensureProd(pid, item.name || item.product?.name, item.product?.category);
          const cEntry = ensureCat(pEntry.category);
          const qty = Number(item.quantity || 1);
          const lineRev = Number(item.price || item.product?.price || 0) * qty;
          pEntry.unitsSold += qty;
          pEntry.revenue += lineRev;
          cEntry.unitsSold += qty;
          cEntry.revenue += lineRev;
        }
      }

      const productPerformance = Array.from(prodStats.values()).map((p) => ({
        ...p,
        revenue: Math.round(p.revenue),
        conversionRate: p.views > 0 ? Number(((p.unitsSold / p.views) * 100).toFixed(2)) : 0
      }));

      const categoryPerformance = Array.from(catStats.values()).map((c) => ({
        ...c,
        revenue: Math.round(c.revenue),
        viewsChangePct: pctChange(c.views, c.prevViews),
        addToCartRate: c.views > 0 ? Number(((c.addToCarts / c.views) * 100).toFixed(2)) : 0
      }));

      // Customer Journey Funnel
      const visitSessions = new Set<string>();
      const productViewSessions = new Set<string>();
      const cartSessions = new Set<string>();
      const checkoutSessions = new Set<string>();
      const purchaseSessions = new Set<string>();

      const pageStats = new Map<string, { path: string; views: number; engMs: number; sessions: Set<string> }>();
      const landingStats = new Map<string, Set<string>>();
      const deviceStats = new Map<string, Set<string>>();
      const geoStats = new Map<string, Set<string>>();

      for (const ev of currentEvents) {
        if (ev.session_id) {
          visitSessions.add(ev.session_id);
          if (ev.event_name === 'product_view') productViewSessions.add(ev.session_id);
          if (ev.event_name === 'add_to_cart') cartSessions.add(ev.session_id);
          if (ev.event_name === 'begin_checkout') checkoutSessions.add(ev.session_id);
          if (ev.event_name === 'purchase') purchaseSessions.add(ev.session_id);

          if (ev.event_name === 'page_view' && ev.page_path) {
            if (!landingStats.has(ev.page_path)) landingStats.set(ev.page_path, new Set());
            landingStats.get(ev.page_path)!.add(ev.session_id);
          }

          const dev = ev.device_type || 'desktop';
          if (!deviceStats.has(dev)) deviceStats.set(dev, new Set());
          deviceStats.get(dev)!.add(ev.session_id);

          const geoKey = [ev.city, ev.country].filter(Boolean).join(', ') || 'India (Detected)';
          if (!geoStats.has(geoKey)) geoStats.set(geoKey, new Set());
          geoStats.get(geoKey)!.add(ev.session_id);
        }

        if (ev.page_path) {
          let ps = pageStats.get(ev.page_path);
          if (!ps) {
            ps = { path: ev.page_path, views: 0, engMs: 0, sessions: new Set() };
            pageStats.set(ev.page_path, ps);
          }
          if (ev.event_name === 'page_view') ps.views += 1;
          if (ev.engagement_ms > 0) ps.engMs += Number(ev.engagement_ms);
          if (ev.session_id) ps.sessions.add(ev.session_id);
        }
      }

      const purchaseStageCount = Math.max(purchaseSessions.size, currentOrders.length);
      const rawStages = [
        { stage: 'Website Visit', users: visitSessions.size },
        { stage: 'Product View', users: productViewSessions.size },
        { stage: 'Add to Cart', users: cartSessions.size },
        { stage: 'Begin Checkout', users: checkoutSessions.size },
        { stage: 'Purchase', users: purchaseStageCount }
      ];

      const funnel = rawStages.map((s, idx) => {
        const prevCount = idx === 0 ? s.users : rawStages[idx - 1].users;
        const dropOffPct = prevCount > 0 ? Number((((prevCount - s.users) / prevCount) * 100).toFixed(1)) : 0;
        const conversionPct = rawStages[0].users > 0 ? Number(((s.users / rawStages[0].users) * 100).toFixed(1)) : 0;
        return { ...s, dropOffPct: Math.max(0, dropOffPct), conversionPct };
      });

      const topPages = Array.from(pageStats.values())
        .map((p) => ({
          path: p.path,
          views: p.views,
          uniqueSessions: p.sessions.size,
          avgEngagementSec: p.sessions.size > 0 ? Math.round(p.engMs / p.sessions.size / 1000) : 0
        }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 15);

      const devices = Array.from(deviceStats.entries()).map(([device, sess]) => ({
        device,
        sessions: sess.size
      }));

      const geo = Array.from(geoStats.entries())
        .map(([location, sess]) => ({ location, sessions: sess.size }))
        .sort((a, b) => b.sessions - a.sessions)
        .slice(0, 10);

      // Actionable Insights (Strictly grounded in real observed metrics — zero fake recommendations)
      const insights: any[] = [];

      const highViewLowConv = productPerformance
        .filter((p) => p.views >= 10 && p.conversionRate < 2)
        .sort((a, b) => b.views - a.views)[0];
      if (highViewLowConv) {
        insights.push({
          id: `ins-prod-${highViewLowConv.id}`,
          severity: 'opportunity',
          category: 'product',
          title: `${highViewLowConv.name} has high traffic but low conversion`,
          description: `Received ${highViewLowConv.views} product views with ${highViewLowConv.unitsSold} purchases (${highViewLowConv.conversionRate}% conversion). Consider adding a product-page banner or limited-time offer.`,
          actionLabel: 'Create Product Promotion'
        });
      }

      for (const cat of categoryPerformance) {
        if (cat.viewsChangePct !== null && cat.viewsChangePct >= 20 && cat.views >= 10 && cat.addToCartRate < 5) {
          insights.push({
            id: `ins-cat-${cat.category}`,
            severity: 'opportunity',
            category: 'product',
            title: `${cat.category} traffic grew ${cat.viewsChangePct}% with low add-to-cart`,
            description: `Category views increased by ${cat.viewsChangePct}% compared to the previous period, but add-to-cart rate is ${cat.addToCartRate}%. Consider introducing a category-specific offer.`,
            actionLabel: 'Launch Category Offer'
          });
          break;
        }
      }

      // Promo campaign clicks with zero conversions
      const promoBuckets = new Map<string, { clicks: number; conversions: number }>();
      for (const pe of promoRows || []) {
        const b = promoBuckets.get(pe.campaign_id) || { clicks: 0, conversions: 0 };
        if (pe.event_type === 'click') b.clicks += 1;
        if (pe.event_type === 'conversion') b.conversions += 1;
        promoBuckets.set(pe.campaign_id, b);
      }
      for (const [cid, stats] of promoBuckets.entries()) {
        if (stats.clicks >= 10 && stats.conversions === 0) {
          insights.push({
            id: `ins-camp-${cid}`,
            severity: 'warning',
            category: 'campaign',
            title: `Campaign ${cid} has ${stats.clicks} clicks but 0 conversions`,
            description: `Visitors are clicking this promotion, but none completed checkout yet. Review the landing URL or discount incentive.`,
            actionLabel: 'Review Campaign'
          });
          break;
        }
      }

      if (cur.sessions >= 10 && cur.checkoutInitiations > 0 && cur.completedPurchases === 0) {
        insights.push({
          id: 'ins-funnel-checkout',
          severity: 'warning',
          category: 'funnel',
          title: 'Checkout drop-off detected',
          description: `${cur.checkoutInitiations} checkout initiations recorded in this period with 0 completed purchases. Consider an exit-intent or cart-abandonment popup.`,
          actionLabel: 'Create Cart Abandonment Popup'
        });
      }

      res.json({
        window: {
          range,
          startDate: currentStart.toISOString(),
          endDate: currentEnd.toISOString(),
          previousStartDate: prevStart.toISOString(),
          previousEndDate: prevEnd.toISOString()
        },
        kpis,
        traffic: {
          channels,
          sourceMedium,
          utmCampaigns,
          trafficTrend
        },
        products: {
          topViewed: [...productPerformance].sort((a, b) => b.views - a.views).slice(0, 10),
          topAddedToCart: [...productPerformance].sort((a, b) => b.addToCarts - a.addToCarts).slice(0, 10),
          bestSelling: [...productPerformance].sort((a, b) => b.revenue - a.revenue).slice(0, 10),
          highViewsLowPurchase: productPerformance
            .filter((p) => p.views > 0 && p.unitsSold === 0)
            .sort((a, b) => b.views - a.views)
            .slice(0, 10),
          categoryPerformance
        },
        journey: {
          funnel,
          topPages,
          devices,
          geo
        },
        insights,
        ga4: ga4Row?.is_connected
          ? {
              isConnected: true,
              propertyId: ga4Row.property_id,
              propertyName: ga4Row.property_name,
              lastSyncedAt: ga4Row.last_synced_at,
              snapshot: ga4Row.cached_snapshot || null
            }
          : { isConnected: false }
      });
    } catch (err: any) {
      res.status(500).json({ error: err?.message || 'Failed to compute analytics overview.' });
    }
  });

  // Admin: Real PageSpeed Insights Core Web Vitals
  router.get('/api/cms/analytics/pagespeed', authenticateAdmin, async (req: Request, res: Response) => {
    const targetUrl = typeof req.query.url === 'string' && req.query.url.trim()
      ? req.query.url.trim()
      : 'https://sajavat.shop';
    const strategy = req.query.strategy === 'desktop' ? 'desktop' : 'mobile';

    try {
      const apiKey = process.env.GOOGLE_PAGESPEED_API_KEY || '';
      const params = new URLSearchParams({
        url: targetUrl,
        strategy,
        category: 'performance'
      });
      if (apiKey) params.set('key', apiKey);

      const response = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`);
      const data: any = await response.json();

      if (!response.ok || data?.error) {
        return res.status(response.status || 502).json({
          url: targetUrl,
          strategy,
          fetchedAt: new Date().toISOString(),
          performanceScore: null,
          lcpMs: null,
          inpMs: null,
          clsScore: null,
          fcpMs: null,
          ttfbMs: null,
          opportunities: [],
          error: data?.error?.message || `PageSpeed API error (HTTP ${response.status})`
        });
      }

      const lhr = data.lighthouseResult || {};
      const audits = lhr.audits || {};
      const perfScore = lhr.categories?.performance?.score != null
        ? Math.round(Number(lhr.categories.performance.score) * 100)
        : null;

      const opportunities = Object.values(audits)
        .filter((a: any) => a?.details?.type === 'opportunity' && a?.score !== null && a?.score < 0.9)
        .slice(0, 6)
        .map((a: any) => ({
          id: a.id,
          title: a.title,
          displayValue: a.displayValue || '',
          score: a.score
        }));

      res.json({
        url: targetUrl,
        strategy,
        fetchedAt: new Date().toISOString(),
        performanceScore: perfScore,
        lcpMs: audits['largest-contentful-paint']?.numericValue != null ? Math.round(audits['largest-contentful-paint'].numericValue) : null,
        inpMs: audits['interaction-to-next-paint']?.numericValue != null
          ? Math.round(audits['interaction-to-next-paint'].numericValue)
          : (audits['total-blocking-time']?.numericValue != null ? Math.round(audits['total-blocking-time'].numericValue) : null),
        clsScore: audits['cumulative-layout-shift']?.numericValue != null ? Number(audits['cumulative-layout-shift'].numericValue.toFixed(3)) : null,
        fcpMs: audits['first-contentful-paint']?.numericValue != null ? Math.round(audits['first-contentful-paint'].numericValue) : null,
        ttfbMs: audits['server-response-time']?.numericValue != null ? Math.round(audits['server-response-time'].numericValue) : null,
        opportunities
      });
    } catch (err: any) {
      res.status(502).json({
        url: targetUrl,
        strategy,
        fetchedAt: new Date().toISOString(),
        performanceScore: null,
        lcpMs: null,
        inpMs: null,
        clsScore: null,
        fcpMs: null,
        ttfbMs: null,
        opportunities: [],
        error: err?.message || 'Unable to reach PageSpeed Insights API.'
      });
    }
  });

  // =====================================
  // Google Analytics 4 OAuth 2.0 & Data API
  // =====================================

  const resolveGa4RedirectUri = (req: Request): string => {
    if (process.env.GOOGLE_GA4_REDIRECT_URI && process.env.GOOGLE_GA4_REDIRECT_URI.trim()) {
      return process.env.GOOGLE_GA4_REDIRECT_URI.trim();
    }
    const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    const host = req.get('host') || '';
    const proto = forwardedProto || (host.includes('localhost') || host.startsWith('127.0.0.1') ? 'http' : req.protocol || 'https');
    return `${proto}://${host}/api/cms/analytics/ga4/callback`;
  };

  router.get('/api/cms/analytics/ga4/status', authenticateAdmin, async (req: Request, res: Response) => {
    const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
    const oauthConfigured = Boolean(clientId && clientSecret);
    const redirectUri = resolveGa4RedirectUri(req);

    const supabase = createSupabaseAdmin();
    if (!supabase) {
      return res.json({ oauthConfigured, isConnected: false, redirectUri });
    }

    const { data } = await supabase.from('analytics_integrations').select('*').eq('id', 'ga4').maybeSingle();
    res.json({
      oauthConfigured,
      redirectUri,
      isConnected: Boolean(data?.is_connected),
      hasOAuthTokens: Boolean(data?.access_token || data?.refresh_token),
      googleEmail: data?.google_email || null,
      propertyId: data?.property_id || null,
      propertyName: data?.property_name || null,
      lastSyncedAt: data?.last_synced_at || null,
      lastError: data?.last_error || null
    });
  });

  router.get('/api/cms/analytics/ga4/auth-url', authenticateAdmin, (req: Request, res: Response) => {
    const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
    if (!clientId || !clientSecret) {
      return res.status(400).json({
        error: 'Google OAuth 2.0 server credentials (GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET) are not configured in environment variables.'
      });
    }

    const redirectUri = resolveGa4RedirectUri(req);
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      access_type: 'offline',
      prompt: 'consent',
      scope: [
        'https://www.googleapis.com/auth/analytics.readonly',
        'https://www.googleapis.com/auth/userinfo.email'
      ].join(' ')
    });

    res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`, redirectUri });
  });

  router.get('/api/cms/analytics/ga4/callback', async (req: Request, res: Response) => {
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const oauthErr = typeof req.query.error === 'string' ? req.query.error : '';
    if (oauthErr || !code) {
      return res.redirect(`/cms?ga4_error=${encodeURIComponent(oauthErr || 'Missing authorization code')}`);
    }

    const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
    const redirectUri = resolveGa4RedirectUri(req);

    try {
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code'
        })
      });
      const tokenData: any = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        return res.redirect(`/cms?ga4_error=${encodeURIComponent(tokenData?.error_description || 'Token exchange failed')}`);
      }

      let googleEmail: string | null = null;
      try {
        const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
          headers: { Authorization: `Bearer ${tokenData.access_token}` }
        });
        const userData: any = await userRes.json();
        googleEmail = userData?.email || null;
      } catch {}

      const supabase = createSupabaseAdmin();
      if (supabase) {
        await supabase.from('analytics_integrations').upsert({
          id: 'ga4',
          provider: 'google_analytics_4',
          is_connected: false, // Only marked connected after a GA4 property is selected and verified
          google_email: googleEmail,
          access_token: tokenData.access_token,
          refresh_token: tokenData.refresh_token || null,
          token_expires_at: new Date(Date.now() + Number(tokenData.expires_in || 3600) * 1000).toISOString(),
          last_error: null,
          updated_at: new Date().toISOString()
        });
      }

      res.redirect('/cms?ga4=oauth_ready');
    } catch (err: any) {
      res.redirect(`/cms?ga4_error=${encodeURIComponent(err?.message || 'OAuth callback failed')}`);
    }
  });

  router.get('/api/cms/analytics/ga4/properties', authenticateAdmin, async (_req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { data: integration } = await supabase.from('analytics_integrations').select('*').eq('id', 'ga4').maybeSingle();
    if (!integration?.access_token && !integration?.refresh_token) {
      return res.status(400).json({ error: 'Connect a Google account first.' });
    }

    const accessToken = await refreshGa4AccessToken(integration, supabase);
    if (!accessToken) {
      return res.status(401).json({ error: 'Google OAuth session expired. Please reconnect.' });
    }

    try {
      const apiRes = await fetch('https://analyticsadmin.googleapis.com/v1beta/accountSummaries', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data: any = await apiRes.json();
      if (!apiRes.ok) {
        return res.status(apiRes.status).json({ error: data?.error?.message || 'Unable to list GA4 properties.' });
      }

      const properties: Array<{ propertyId: string; displayName: string; accountName: string }> = [];
      for (const acc of data.accountSummaries || []) {
        for (const prop of acc.propertySummaries || []) {
          const cleanId = String(prop.property || '').replace('properties/', '');
          if (cleanId) {
            properties.push({
              propertyId: cleanId,
              displayName: prop.displayName || cleanId,
              accountName: acc.displayName || 'Google Analytics Account'
            });
          }
        }
      }
      res.json({ properties });
    } catch (err: any) {
      res.status(502).json({ error: err?.message || 'Failed to fetch GA4 properties.' });
    }
  });

  router.post('/api/cms/analytics/ga4/select-property', authenticateAdmin, async (req: Request, res: Response) => {
    const { propertyId, propertyName } = req.body || {};
    if (!propertyId || typeof propertyId !== 'string') {
      return res.status(400).json({ error: 'GA4 propertyId is required.' });
    }

    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { data: integration } = await supabase.from('analytics_integrations').select('*').eq('id', 'ga4').maybeSingle();
    const accessToken = await refreshGa4AccessToken(integration, supabase);
    if (!accessToken) {
      return res.status(401).json({ error: 'Google OAuth session expired. Please reconnect.' });
    }

    try {
      const snapshot = await fetchGa4Report(accessToken, propertyId.trim());
      const nowIso = new Date().toISOString();
      await supabase
        .from('analytics_integrations')
        .update({
          is_connected: true,
          property_id: propertyId.trim(),
          property_name: typeof propertyName === 'string' && propertyName.trim() ? propertyName.trim() : propertyId.trim(),
          last_synced_at: nowIso,
          last_error: null,
          cached_snapshot: snapshot,
          updated_at: nowIso
        })
        .eq('id', 'ga4');

      res.json({ success: true, lastSyncedAt: nowIso, snapshot });
    } catch (err: any) {
      await supabase
        .from('analytics_integrations')
        .update({
          is_connected: false,
          last_error: err?.message || 'Verification failed',
          updated_at: new Date().toISOString()
        })
        .eq('id', 'ga4');
      res.status(400).json({ error: err?.message || 'GA4 property verification failed.' });
    }
  });

  router.post('/api/cms/analytics/ga4/sync', authenticateAdmin, async (_req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { data: integration } = await supabase.from('analytics_integrations').select('*').eq('id', 'ga4').maybeSingle();
    if (!integration?.property_id) {
      return res.status(400).json({ error: 'No GA4 property selected.' });
    }

    const accessToken = await refreshGa4AccessToken(integration, supabase);
    if (!accessToken) {
      return res.status(401).json({ error: 'Google OAuth session expired. Please reconnect.' });
    }

    try {
      const snapshot = await fetchGa4Report(accessToken, integration.property_id);
      const nowIso = new Date().toISOString();
      await supabase
        .from('analytics_integrations')
        .update({
          is_connected: true,
          last_synced_at: nowIso,
          last_error: null,
          cached_snapshot: snapshot,
          updated_at: nowIso
        })
        .eq('id', 'ga4');

      res.json({ success: true, lastSyncedAt: nowIso, snapshot });
    } catch (err: any) {
      await supabase
        .from('analytics_integrations')
        .update({
          last_error: err?.message || 'Sync failed',
          updated_at: new Date().toISOString()
        })
        .eq('id', 'ga4');
      res.status(502).json({ error: err?.message || 'GA4 sync failed.' });
    }
  });

  router.post('/api/cms/analytics/ga4/disconnect', authenticateAdmin, async (_req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    await supabase
      .from('analytics_integrations')
      .upsert({
        id: 'ga4',
        provider: 'google_analytics_4',
        is_connected: false,
        google_email: null,
        property_id: null,
        property_name: null,
        access_token: null,
        refresh_token: null,
        token_expires_at: null,
        last_synced_at: null,
        last_error: null,
        cached_snapshot: null,
        updated_at: new Date().toISOString()
      });

    res.json({ success: true });
  });

  return router;
}
