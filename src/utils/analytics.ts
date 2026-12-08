// Asynchronous, deduplicated first-party analytics & promotion tracking for Sajavat

const recentEventKeys = new Map<string, number>();
const sessionPromoImpressions = new Set<string>();

export function hasTrackingConsent(): boolean {
  try {
    return localStorage.getItem('sajavat_privacy_consent') !== 'declined';
  } catch {
    return true;
  }
}

export function getVisitorId(): { visitorId: string; isNewVisitor: boolean } {
  try {
    let vid = localStorage.getItem('sajavat_visitor_id');
    if (vid) return { visitorId: vid, isNewVisitor: false };
    vid = `vis_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem('sajavat_visitor_id', vid);
    localStorage.setItem('sajavat_first_seen', new Date().toISOString());
    return { visitorId: vid, isNewVisitor: true };
  } catch {
    return { visitorId: 'vis_ephemeral', isNewVisitor: false };
  }
}

export function getSessionId(): string {
  try {
    let sid = sessionStorage.getItem('sajavat_session_id');
    if (sid) return sid;
    sid = `ses_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    sessionStorage.setItem('sajavat_session_id', sid);
    return sid;
  } catch {
    return 'ses_ephemeral';
  }
}

export function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export function getUtmParams(): { utmSource?: string; utmMedium?: string; utmCampaign?: string } {
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source') || sessionStorage.getItem('sajavat_utm_source') || undefined;
    const utmMedium = params.get('utm_medium') || sessionStorage.getItem('sajavat_utm_medium') || undefined;
    const utmCampaign = params.get('utm_campaign') || sessionStorage.getItem('sajavat_utm_campaign') || undefined;

    if (params.get('utm_source')) sessionStorage.setItem('sajavat_utm_source', params.get('utm_source')!);
    if (params.get('utm_medium')) sessionStorage.setItem('sajavat_utm_medium', params.get('utm_medium')!);
    if (params.get('utm_campaign')) sessionStorage.setItem('sajavat_utm_campaign', params.get('utm_campaign')!);

    return { utmSource, utmMedium, utmCampaign };
  } catch {
    return {};
  }
}

export interface TrackAnalyticsInput {
  eventName: 'page_view' | 'product_view' | 'add_to_cart' | 'begin_checkout' | 'purchase' | 'engagement';
  pagePath?: string;
  pageTitle?: string;
  productId?: string;
  productName?: string;
  category?: string;
  revenue?: number;
  orderId?: string;
  engagementMs?: number;
}

export function trackAnalyticsEvent(input: TrackAnalyticsInput) {
  if (typeof window === 'undefined' || !hasTrackingConsent()) return;

  const pagePath = input.pagePath || window.location.pathname || '/';
  // Skip admin CMS routes from storefront analytics
  if (pagePath.startsWith('/cms') || pagePath.startsWith('/admin')) return;

  const dedupeKey = `${input.eventName}:${pagePath}:${input.productId || ''}:${input.orderId || ''}`;
  const now = Date.now();
  const lastSent = recentEventKeys.get(dedupeKey) || 0;
  if (input.eventName !== 'add_to_cart' && now - lastSent < 2500) {
    return;
  }
  recentEventKeys.set(dedupeKey, now);

  const { visitorId, isNewVisitor } = getVisitorId();
  const sessionId = getSessionId();
  const { utmSource, utmMedium, utmCampaign } = getUtmParams();

  const payload = {
    eventName: input.eventName,
    visitorId,
    sessionId,
    pagePath,
    pageTitle: input.pageTitle || document.title,
    referrer: document.referrer || undefined,
    utmSource,
    utmMedium,
    utmCampaign,
    deviceType: getDeviceType(),
    productId: input.productId,
    productName: input.productName,
    category: input.category,
    revenue: input.revenue,
    orderId: input.orderId,
    engagementMs: input.engagementMs,
    isNewVisitor
  };

  fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true
  }).catch(() => {});
}

export function trackPromoEvent(input: {
  campaignId: string;
  campaignKind: 'banner' | 'popup';
  eventType: 'impression' | 'click' | 'dismiss' | 'conversion';
  revenue?: number;
  orderId?: string;
}) {
  if (typeof window === 'undefined' || !hasTrackingConsent()) return;

  if (input.eventType === 'impression') {
    const impKey = `${input.campaignKind}:${input.campaignId}`;
    if (sessionPromoImpressions.has(impKey)) return;
    sessionPromoImpressions.add(impKey);
  }

  const { visitorId } = getVisitorId();
  const sessionId = getSessionId();

  fetch('/api/promotions/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...input,
      visitorId,
      sessionId,
      pagePath: window.location.pathname || '/'
    }),
    keepalive: true
  }).catch(() => {});
}

export function recordLastClickedPromo(campaignId: string, campaignKind: 'banner' | 'popup') {
  try {
    sessionStorage.setItem('sajavat_last_promo', JSON.stringify({ campaignId, campaignKind, ts: Date.now() }));
  } catch {}
}

export function getLastClickedPromo(): { campaignId: string; campaignKind: 'banner' | 'popup' } | null {
  try {
    const raw = sessionStorage.getItem('sajavat_last_promo');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.campaignId && Date.now() - Number(parsed.ts || 0) < 24 * 60 * 60 * 1000) {
      return { campaignId: parsed.campaignId, campaignKind: parsed.campaignKind || 'popup' };
    }
  } catch {}
  return null;
}
