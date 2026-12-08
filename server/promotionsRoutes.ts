import { Router, Request, Response } from 'express';
import { createAdminClient as createSupabaseAdmin } from '../utils/supabase/server.js';

interface PromotionsRouterDeps {
  authenticateAdmin: (req: any, res: Response, next: () => void) => void;
}

const VALID_PLACEMENTS = new Set([
  'homepage_hero',
  'homepage_secondary',
  'category_page',
  'product_page',
  'collection_page',
  'special_offer',
  'promotional_section',
  'custom'
]);

const VALID_BANNER_STATUSES = new Set(['active', 'inactive', 'draft', 'scheduled']);

const VALID_POPUP_TYPES = new Set([
  'welcome',
  'exit_intent',
  'cart_abandonment',
  'inactivity',
  'returning_visitor',
  'festive',
  'free_shipping',
  'limited_time'
]);

const VALID_FREQUENCY_MODES = new Set(['once_per_session', 'daily', 'weekly', 'custom']);
const VALID_EVENT_TYPES = new Set(['impression', 'click', 'dismiss', 'conversion']);

function mapBannerRow(row: any) {
  const status = VALID_BANNER_STATUSES.has(row.status)
    ? row.status
    : row.is_active
      ? 'active'
      : 'inactive';
  return {
    id: row.id,
    internalName: row.internal_name || row.title,
    title: row.title,
    subtitle: row.subtitle || '',
    description: row.description || '',
    desktopImage: row.desktop_image || '',
    mobileImage: row.mobile_image || '',
    altText: row.alt_text || row.title || '',
    ctaText: row.cta_text || '',
    ctaUrl: row.cta_url || '',
    placement: row.placement || 'homepage_secondary',
    targetCategory: row.target_category || '',
    startDate: row.start_date || null,
    endDate: row.end_date || null,
    isActive: Boolean(row.is_active) && status !== 'draft' && status !== 'inactive',
    status,
    priority: Number(row.priority ?? 10),
    campaignTag: row.campaign_tag || '',
    abGroupId: row.ab_group_id || '',
    abVariantLabel: row.ab_variant_label || '',
    abTrafficSplit: Number(row.ab_traffic_split ?? 50),
    styleConfig: row.style_config || {},
    versionHistory: Array.isArray(row.version_history) ? row.version_history : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapPopupRow(row: any) {
  return {
    id: row.id,
    name: row.name,
    campaignType: row.campaign_type || 'welcome',
    heading: row.heading,
    description: row.description || '',
    offerBadge: row.offer_badge || '',
    couponCode: row.coupon_code || '',
    imageUrl: row.image_url || '',
    ctaText: row.cta_text || '',
    ctaUrl: row.cta_url || '',
    startDate: row.start_date || null,
    endDate: row.end_date || null,
    isActive: Boolean(row.is_active),
    priority: Number(row.priority ?? 10),
    targetingLogic: row.targeting_logic === 'OR' ? 'OR' : 'AND',
    targetingRules: row.targeting_rules || {},
    frequencyMode: row.frequency_mode || 'once_per_session',
    maxImpressionsPerVisitor: Number(row.max_impressions_per_visitor ?? 3),
    minIntervalHours: Number(row.min_interval_hours ?? 24),
    respectConsent: row.respect_consent !== false,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function getCampaignScheduleStatus(isActive: boolean, startDate?: string | null, endDate?: string | null): 'active' | 'scheduled' | 'disabled' | 'expired' {
  if (!isActive) return 'disabled';
  const now = Date.now();
  if (startDate && new Date(startDate).getTime() > now) return 'scheduled';
  if (endDate && new Date(endDate).getTime() < now) return 'expired';
  return 'active';
}

function isWithinSchedule(isActive: boolean, startDate?: string | null, endDate?: string | null): boolean {
  return getCampaignScheduleStatus(isActive, startDate, endDate) === 'active';
}

export function createPromotionsRouter({ authenticateAdmin }: PromotionsRouterDeps) {
  const router = Router();

  // Public: Active Banners & Popups for Storefront
  router.get('/api/promotions/active', async (_req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) {
      return res.json({ banners: [], popups: [] });
    }
    try {
      const [{ data: bannerRows }, { data: popupRows }] = await Promise.all([
        supabase.from('promo_banners').select('*').eq('is_active', true).order('priority', { ascending: true }),
        supabase.from('promo_popups').select('*').eq('is_active', true).order('priority', { ascending: true })
      ]);

      const banners = (bannerRows || [])
        .map(mapBannerRow)
        .filter((b) => isWithinSchedule(b.isActive, b.startDate, b.endDate));
      const popups = (popupRows || [])
        .map(mapPopupRow)
        .filter((p) => isWithinSchedule(p.isActive, p.startDate, p.endDate));

      res.json({ banners, popups });
    } catch (err: any) {
      res.status(500).json({ error: err?.message || 'Failed to load active promotions.' });
    }
  });

  // Public: Asynchronous Promotion Event Tracking
  router.post('/api/promotions/track', async (req: Request, res: Response) => {
    const { campaignId, campaignKind, eventType, visitorId, sessionId, pagePath, revenue, orderId } = req.body || {};
    if (
      !campaignId ||
      typeof campaignId !== 'string' ||
      (campaignKind !== 'banner' && campaignKind !== 'popup') ||
      !VALID_EVENT_TYPES.has(eventType) ||
      !visitorId ||
      typeof visitorId !== 'string'
    ) {
      return res.status(400).json({ error: 'Invalid promotion tracking payload.' });
    }

    const supabase = createSupabaseAdmin();
    if (!supabase) {
      return res.status(202).json({ accepted: true, persisted: false });
    }

    try {
      await supabase.from('promo_events').insert({
        campaign_id: campaignId.slice(0, 120),
        campaign_kind: campaignKind,
        event_type: eventType,
        visitor_id: visitorId.slice(0, 120),
        session_id: typeof sessionId === 'string' ? sessionId.slice(0, 120) : null,
        page_path: typeof pagePath === 'string' ? pagePath.slice(0, 255) : null,
        revenue: Number.isFinite(Number(revenue)) ? Math.max(0, Number(revenue)) : 0,
        order_id: typeof orderId === 'string' ? orderId.slice(0, 120) : null
      });
      res.status(202).json({ accepted: true, persisted: true });
    } catch (err: any) {
      res.status(500).json({ error: err?.message || 'Failed to record promotion event.' });
    }
  });

  // Admin: List All Banners
  router.get('/api/cms/promotions/banners', authenticateAdmin, async (_req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });
    const { data, error } = await supabase
      .from('promo_banners')
      .select('*')
      .order('priority', { ascending: true })
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ banners: (data || []).map(mapBannerRow) });
  });

  // Admin: Create Banner
  router.post('/api/cms/promotions/banners', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const b = req.body || {};
    if (!b.title || typeof b.title !== 'string' || !b.title.trim()) {
      return res.status(400).json({ error: 'Banner title is required.' });
    }
    const placement = VALID_PLACEMENTS.has(b.placement) ? b.placement : 'homepage_secondary';
    const id = typeof b.id === 'string' && b.id.trim()
      ? b.id.trim()
      : `bnr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const status = VALID_BANNER_STATUSES.has(b.status)
      ? b.status
      : b.isActive === false
        ? 'inactive'
        : b.startDate && new Date(b.startDate).getTime() > Date.now()
          ? 'scheduled'
          : 'active';

    const payload = {
      id,
      internal_name: typeof b.internalName === 'string' && b.internalName.trim() ? b.internalName.trim().slice(0, 160) : b.title.trim().slice(0, 160),
      title: b.title.trim().slice(0, 160),
      subtitle: typeof b.subtitle === 'string' ? b.subtitle.trim().slice(0, 240) : '',
      description: typeof b.description === 'string' ? b.description.trim().slice(0, 600) : '',
      desktop_image: typeof b.desktopImage === 'string' ? b.desktopImage.trim() : '',
      mobile_image: typeof b.mobileImage === 'string' ? b.mobileImage.trim() : '',
      alt_text: typeof b.altText === 'string' ? b.altText.trim().slice(0, 200) : '',
      cta_text: typeof b.ctaText === 'string' ? b.ctaText.trim().slice(0, 80) : '',
      cta_url: typeof b.ctaUrl === 'string' ? b.ctaUrl.trim().slice(0, 300) : '',
      placement,
      target_category: typeof b.targetCategory === 'string' ? b.targetCategory.trim().slice(0, 80) : '',
      start_date: b.startDate || null,
      end_date: b.endDate || null,
      status,
      is_active: status === 'active' || status === 'scheduled',
      priority: Number.isFinite(Number(b.priority)) ? Math.max(1, Math.min(999, Math.floor(Number(b.priority)))) : 10,
      campaign_tag: typeof b.campaignTag === 'string' ? b.campaignTag.trim().slice(0, 80) : '',
      ab_group_id: typeof b.abGroupId === 'string' ? b.abGroupId.trim().slice(0, 80) : '',
      ab_variant_label: typeof b.abVariantLabel === 'string' ? b.abVariantLabel.trim().slice(0, 10) : '',
      ab_traffic_split: Number.isFinite(Number(b.abTrafficSplit)) ? Math.max(1, Math.min(99, Math.floor(Number(b.abTrafficSplit)))) : 50,
      style_config: b.styleConfig && typeof b.styleConfig === 'object' ? b.styleConfig : {},
      version_history: [],
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase.from('promo_banners').insert(payload).select('*').single();
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ success: true, banner: mapBannerRow(data) });
  });

  // Admin: Update Banner (automatically records version snapshot)
  router.put('/api/cms/promotions/banners/:id', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { id } = req.params;
    const { data: existing } = await supabase.from('promo_banners').select('*').eq('id', id).maybeSingle();
    const b = req.body || {};
    const updates: Record<string, any> = { updated_at: new Date().toISOString() };

    if (typeof b.internalName === 'string') updates.internal_name = b.internalName.trim().slice(0, 160);
    if (typeof b.title === 'string' && b.title.trim()) updates.title = b.title.trim().slice(0, 160);
    if (typeof b.subtitle === 'string') updates.subtitle = b.subtitle.trim().slice(0, 240);
    if (typeof b.description === 'string') updates.description = b.description.trim().slice(0, 600);
    if (typeof b.desktopImage === 'string') updates.desktop_image = b.desktopImage.trim();
    if (typeof b.mobileImage === 'string') updates.mobile_image = b.mobileImage.trim();
    if (typeof b.altText === 'string') updates.alt_text = b.altText.trim().slice(0, 200);
    if (typeof b.ctaText === 'string') updates.cta_text = b.ctaText.trim().slice(0, 80);
    if (typeof b.ctaUrl === 'string') updates.cta_url = b.ctaUrl.trim().slice(0, 300);
    if (VALID_PLACEMENTS.has(b.placement)) updates.placement = b.placement;
    if (typeof b.targetCategory === 'string') updates.target_category = b.targetCategory.trim().slice(0, 80);
    if (b.startDate !== undefined) updates.start_date = b.startDate || null;
    if (b.endDate !== undefined) updates.end_date = b.endDate || null;
    if (VALID_BANNER_STATUSES.has(b.status)) {
      updates.status = b.status;
      updates.is_active = b.status === 'active' || b.status === 'scheduled';
    } else if (typeof b.isActive === 'boolean') {
      updates.is_active = b.isActive;
      updates.status = b.isActive ? 'active' : 'inactive';
    }
    if (b.priority !== undefined && Number.isFinite(Number(b.priority))) {
      updates.priority = Math.max(1, Math.min(999, Math.floor(Number(b.priority))));
    }
    if (typeof b.campaignTag === 'string') updates.campaign_tag = b.campaignTag.trim().slice(0, 80);
    if (typeof b.abGroupId === 'string') updates.ab_group_id = b.abGroupId.trim().slice(0, 80);
    if (typeof b.abVariantLabel === 'string') updates.ab_variant_label = b.abVariantLabel.trim().slice(0, 10);
    if (b.abTrafficSplit !== undefined && Number.isFinite(Number(b.abTrafficSplit))) {
      updates.ab_traffic_split = Math.max(1, Math.min(99, Math.floor(Number(b.abTrafficSplit))));
    }
    if (b.styleConfig && typeof b.styleConfig === 'object') {
      updates.style_config = b.styleConfig;
    }

    if (existing) {
      const prevHistory = Array.isArray(existing.version_history) ? existing.version_history : [];
      const snapshot = {
        versionId: `ver_${Date.now()}`,
        savedAt: existing.updated_at || new Date().toISOString(),
        status: existing.status || (existing.is_active ? 'active' : 'inactive'),
        title: existing.title,
        subtitle: existing.subtitle || '',
        description: existing.description || '',
        desktopImage: existing.desktop_image || '',
        mobileImage: existing.mobile_image || '',
        ctaText: existing.cta_text || '',
        ctaUrl: existing.cta_url || '',
        placement: existing.placement || 'homepage_secondary',
        styleConfig: existing.style_config || {}
      };
      updates.version_history = [snapshot, ...prevHistory].slice(0, 10);
    }

    const { data, error } = await supabase
      .from('promo_banners')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, banner: mapBannerRow(data) });
  });

  // Admin: Duplicate Banner as Draft
  router.post('/api/cms/promotions/banners/:id/duplicate', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { data: src, error: fetchErr } = await supabase
      .from('promo_banners')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (fetchErr || !src) return res.status(404).json({ error: 'Banner not found.' });

    const copyId = `bnr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const copyPayload = {
      id: copyId,
      internal_name: `${src.internal_name || src.title} (Copy)`.slice(0, 160),
      title: src.title,
      subtitle: src.subtitle,
      description: src.description,
      desktop_image: src.desktop_image,
      mobile_image: src.mobile_image,
      alt_text: src.alt_text,
      cta_text: src.cta_text,
      cta_url: src.cta_url,
      placement: src.placement,
      target_category: src.target_category,
      start_date: src.start_date,
      end_date: src.end_date,
      status: 'draft',
      is_active: false,
      priority: Number(src.priority ?? 10) + 1,
      campaign_tag: src.campaign_tag,
      ab_group_id: src.ab_group_id,
      ab_variant_label: src.ab_variant_label === 'A' ? 'B' : src.ab_variant_label,
      ab_traffic_split: src.ab_traffic_split,
      style_config: src.style_config || {},
      version_history: [],
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase.from('promo_banners').insert(copyPayload).select('*').single();
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ success: true, banner: mapBannerRow(data) });
  });

  // Admin: Restore Banner Version
  router.post('/api/cms/promotions/banners/:id/restore-version', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { versionId } = req.body || {};
    const { data: existing, error: fetchErr } = await supabase
      .from('promo_banners')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (fetchErr || !existing) return res.status(404).json({ error: 'Banner not found.' });

    const history = Array.isArray(existing.version_history) ? existing.version_history : [];
    const target = history.find((v: any) => v.versionId === versionId);
    if (!target) return res.status(404).json({ error: 'Version snapshot not found.' });

    const { data, error } = await supabase
      .from('promo_banners')
      .update({
        title: target.title,
        subtitle: target.subtitle || '',
        description: target.description || '',
        desktop_image: target.desktopImage || '',
        mobile_image: target.mobileImage || '',
        cta_text: target.ctaText || '',
        cta_url: target.ctaUrl || '',
        placement: VALID_PLACEMENTS.has(target.placement) ? target.placement : existing.placement,
        style_config: target.styleConfig || {},
        updated_at: new Date().toISOString()
      })
      .eq('id', req.params.id)
      .select('*')
      .single();
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, banner: mapBannerRow(data) });
  });

  // Admin: Bulk Status Update (Activate / Deactivate / Draft)
  router.post('/api/cms/promotions/banners/bulk-status', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { ids, status } = req.body || {};
    if (!Array.isArray(ids) || ids.length === 0 || !VALID_BANNER_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Valid banner ids array and status are required.' });
    }

    const { error } = await supabase
      .from('promo_banners')
      .update({
        status,
        is_active: status === 'active' || status === 'scheduled',
        updated_at: new Date().toISOString()
      })
      .in('id', ids);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  // Admin: Broken Destination URL Checker
  router.post('/api/cms/promotions/check-url', authenticateAdmin, async (req: Request, res: Response) => {
    const { url } = req.body || {};
    if (!url || typeof url !== 'string' || !url.trim()) {
      return res.json({ valid: false, reason: 'Destination URL is empty.' });
    }
    const clean = url.trim();
    if (clean.startsWith('/')) {
      const knownPrefixes = [
        '/',
        '/shop',
        '/product/',
        '/journal',
        '/about',
        '/contact',
        '/care-guide',
        '/shipping-delivery',
        '/transit-breakage',
        '/faqs',
        '/store-map',
        '/checkout',
        '/shipping-policy',
        '/return-policy',
        '/privacy-policy',
        '/terms-and-conditions'
      ];
      const matches = clean === '/' || knownPrefixes.some((p) => p !== '/' && clean.startsWith(p));
      return res.json({
        valid: matches,
        reason: matches ? 'Valid internal Sajavat route.' : 'Unrecognized internal route path.'
      });
    }

    if (!/^https?:\/\//i.test(clean)) {
      return res.json({ valid: false, reason: 'URL must start with / or https://' });
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const r = await fetch(clean, { method: 'HEAD', signal: controller.signal });
      clearTimeout(timeout);
      return res.json({
        valid: r.ok || r.status === 405,
        status: r.status,
        reason: r.ok ? `Reachable (HTTP ${r.status})` : `Returned HTTP ${r.status}`
      });
    } catch (err: any) {
      return res.json({ valid: false, reason: err?.message || 'Unable to reach URL.' });
    }
  });

  // Admin: Delete Banner
  router.delete('/api/cms/promotions/banners/:id', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });
    const { error } = await supabase.from('promo_banners').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  // Admin: List All Popups
  router.get('/api/cms/promotions/popups', authenticateAdmin, async (_req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });
    const { data, error } = await supabase
      .from('promo_popups')
      .select('*')
      .order('priority', { ascending: true })
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ popups: (data || []).map(mapPopupRow) });
  });

  // Admin: Create Popup
  router.post('/api/cms/promotions/popups', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const p = req.body || {};
    if (!p.heading || typeof p.heading !== 'string' || !p.heading.trim()) {
      return res.status(400).json({ error: 'Popup heading is required.' });
    }
    const id = typeof p.id === 'string' && p.id.trim()
      ? p.id.trim()
      : `pop_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const payload = {
      id,
      name: (typeof p.name === 'string' && p.name.trim() ? p.name.trim() : p.heading.trim()).slice(0, 160),
      campaign_type: VALID_POPUP_TYPES.has(p.campaignType) ? p.campaignType : 'welcome',
      heading: p.heading.trim().slice(0, 180),
      description: typeof p.description === 'string' ? p.description.trim().slice(0, 600) : '',
      offer_badge: typeof p.offerBadge === 'string' ? p.offerBadge.trim().slice(0, 80) : '',
      coupon_code: typeof p.couponCode === 'string' ? p.couponCode.trim().toUpperCase().slice(0, 40) : '',
      image_url: typeof p.imageUrl === 'string' ? p.imageUrl.trim() : '',
      cta_text: typeof p.ctaText === 'string' ? p.ctaText.trim().slice(0, 80) : '',
      cta_url: typeof p.ctaUrl === 'string' ? p.ctaUrl.trim().slice(0, 300) : '',
      start_date: p.startDate || null,
      end_date: p.endDate || null,
      is_active: p.isActive !== false,
      priority: Number.isFinite(Number(p.priority)) ? Math.max(1, Math.min(999, Math.floor(Number(p.priority)))) : 10,
      targeting_logic: p.targetingLogic === 'OR' ? 'OR' : 'AND',
      targeting_rules: p.targetingRules && typeof p.targetingRules === 'object' ? p.targetingRules : {},
      frequency_mode: VALID_FREQUENCY_MODES.has(p.frequencyMode) ? p.frequencyMode : 'once_per_session',
      max_impressions_per_visitor: Number.isFinite(Number(p.maxImpressionsPerVisitor))
        ? Math.max(1, Math.min(100, Math.floor(Number(p.maxImpressionsPerVisitor))))
        : 3,
      min_interval_hours: Number.isFinite(Number(p.minIntervalHours))
        ? Math.max(0, Math.min(720, Math.floor(Number(p.minIntervalHours))))
        : 24,
      respect_consent: p.respectConsent !== false,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase.from('promo_popups').insert(payload).select('*').single();
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ success: true, popup: mapPopupRow(data) });
  });

  // Admin: Update Popup
  router.put('/api/cms/promotions/popups/:id', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { id } = req.params;
    const p = req.body || {};
    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (typeof p.name === 'string' && p.name.trim()) updates.name = p.name.trim().slice(0, 160);
    if (VALID_POPUP_TYPES.has(p.campaignType)) updates.campaign_type = p.campaignType;
    if (typeof p.heading === 'string' && p.heading.trim()) updates.heading = p.heading.trim().slice(0, 180);
    if (typeof p.description === 'string') updates.description = p.description.trim().slice(0, 600);
    if (typeof p.offerBadge === 'string') updates.offer_badge = p.offerBadge.trim().slice(0, 80);
    if (typeof p.couponCode === 'string') updates.coupon_code = p.couponCode.trim().toUpperCase().slice(0, 40);
    if (typeof p.imageUrl === 'string') updates.image_url = p.imageUrl.trim();
    if (typeof p.ctaText === 'string') updates.cta_text = p.ctaText.trim().slice(0, 80);
    if (typeof p.ctaUrl === 'string') updates.cta_url = p.ctaUrl.trim().slice(0, 300);
    if (p.startDate !== undefined) updates.start_date = p.startDate || null;
    if (p.endDate !== undefined) updates.end_date = p.endDate || null;
    if (typeof p.isActive === 'boolean') updates.is_active = p.isActive;
    if (p.priority !== undefined && Number.isFinite(Number(p.priority))) {
      updates.priority = Math.max(1, Math.min(999, Math.floor(Number(p.priority))));
    }
    if (p.targetingLogic === 'AND' || p.targetingLogic === 'OR') updates.targeting_logic = p.targetingLogic;
    if (p.targetingRules && typeof p.targetingRules === 'object') updates.targeting_rules = p.targetingRules;
    if (VALID_FREQUENCY_MODES.has(p.frequencyMode)) updates.frequency_mode = p.frequencyMode;
    if (p.maxImpressionsPerVisitor !== undefined && Number.isFinite(Number(p.maxImpressionsPerVisitor))) {
      updates.max_impressions_per_visitor = Math.max(1, Math.min(100, Math.floor(Number(p.maxImpressionsPerVisitor))));
    }
    if (p.minIntervalHours !== undefined && Number.isFinite(Number(p.minIntervalHours))) {
      updates.min_interval_hours = Math.max(0, Math.min(720, Math.floor(Number(p.minIntervalHours))));
    }
    if (typeof p.respectConsent === 'boolean') updates.respect_consent = p.respectConsent;

    const { data, error } = await supabase
      .from('promo_popups')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, popup: mapPopupRow(data) });
  });

  // Admin: Delete Popup
  router.delete('/api/cms/promotions/popups/:id', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });
    const { error } = await supabase.from('promo_popups').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  // Admin: Campaign Performance Report
  router.get('/api/cms/promotions/performance', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { startDate, endDate, type = 'all', status = 'all', placement = 'all', campaignTag = 'all' } = req.query as Record<string, string>;

    let eventsQuery = supabase.from('promo_events').select('*');
    if (startDate) eventsQuery = eventsQuery.gte('created_at', new Date(startDate).toISOString());
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      eventsQuery = eventsQuery.lte('created_at', end.toISOString());
    }

    const [{ data: bannerRows }, { data: popupRows }, { data: eventRows }] = await Promise.all([
      supabase.from('promo_banners').select('*'),
      supabase.from('promo_popups').select('*'),
      eventsQuery
    ]);

    const statsByCampaign = new Map<
      string,
      { impressions: number; visitors: Set<string>; clicks: number; conversions: number; revenue: number }
    >();

    for (const ev of eventRows || []) {
      let bucket = statsByCampaign.get(ev.campaign_id);
      if (!bucket) {
        bucket = { impressions: 0, visitors: new Set(), clicks: 0, conversions: 0, revenue: 0 };
        statsByCampaign.set(ev.campaign_id, bucket);
      }
      if (ev.event_type === 'impression') {
        bucket.impressions += 1;
        if (ev.visitor_id) bucket.visitors.add(ev.visitor_id);
      } else if (ev.event_type === 'click') {
        bucket.clicks += 1;
      } else if (ev.event_type === 'conversion') {
        bucket.conversions += 1;
        bucket.revenue += Number(ev.revenue || 0);
      }
    }

    const campaigns: any[] = [];

    for (const b of bannerRows || []) {
      const campaignStatus = b.status === 'draft'
        ? 'draft'
        : getCampaignScheduleStatus(b.is_active, b.start_date, b.end_date);
      if (type !== 'all' && type !== 'banner') continue;
      if (status !== 'all' && status !== campaignStatus) continue;
      if (placement !== 'all' && b.placement !== placement) continue;
      if (campaignTag !== 'all' && (b.campaign_tag || '') !== campaignTag) continue;
      const st = statsByCampaign.get(b.id) || { impressions: 0, visitors: new Set(), clicks: 0, conversions: 0, revenue: 0 };
      const ctr = st.impressions > 0 ? Number(((st.clicks / st.impressions) * 100).toFixed(2)) : 0;
      const conversionRate = st.clicks > 0 ? Number(((st.conversions / st.clicks) * 100).toFixed(2)) : 0;
      campaigns.push({
        campaignId: b.id,
        campaignKind: 'banner',
        name: b.internal_name || b.title,
        campaignType: b.placement,
        placement: b.placement,
        campaignTag: b.campaign_tag || '',
        abVariantLabel: b.ab_variant_label || '',
        status: campaignStatus,
        impressions: st.impressions,
        uniqueVisitors: st.visitors.size,
        clicks: st.clicks,
        ctr,
        conversions: st.conversions,
        conversionRate,
        revenue: Math.round(st.revenue)
      });
    }

    for (const p of popupRows || []) {
      const campaignStatus = getCampaignScheduleStatus(p.is_active, p.start_date, p.end_date);
      if (type !== 'all' && type !== 'popup') continue;
      if (status !== 'all' && status !== campaignStatus) continue;
      const st = statsByCampaign.get(p.id) || { impressions: 0, visitors: new Set(), clicks: 0, conversions: 0, revenue: 0 };
      const ctr = st.impressions > 0 ? Number(((st.clicks / st.impressions) * 100).toFixed(2)) : 0;
      const conversionRate = st.clicks > 0 ? Number(((st.conversions / st.clicks) * 100).toFixed(2)) : 0;
      campaigns.push({
        campaignId: p.id,
        campaignKind: 'popup',
        name: p.name || p.heading,
        campaignType: p.campaign_type,
        status: campaignStatus,
        impressions: st.impressions,
        uniqueVisitors: st.visitors.size,
        clicks: st.clicks,
        ctr,
        conversions: st.conversions,
        conversionRate,
        revenue: Math.round(st.revenue)
      });
    }

    res.json({ campaigns });
  });

  return router;
}
