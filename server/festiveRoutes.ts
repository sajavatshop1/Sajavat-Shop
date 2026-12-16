import { Router, Request, Response } from 'express';
import { createAdminClient as createSupabaseAdmin } from '../utils/supabase/server.js';
import { DEFAULT_FESTIVE_THEMES } from '../src/data/festiveThemes.js';
import { FestiveThemeRecord } from '../src/types/index.js';

interface FestiveRouterDeps {
  authenticateAdmin: (req: any, res: Response, next: () => void) => void;
}

function mapFestiveRow(row: any): FestiveThemeRecord {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug || row.id,
    isCustom: Boolean(row.is_custom),
    isActive: Boolean(row.is_active),
    manualOverride: Boolean(row.manual_override),
    status: row.status || 'inactive',
    priority: Number(row.priority ?? 10),
    recurrenceType: row.recurrence_type || 'lunar',
    startDate: row.start_date || null,
    endDate: row.end_date || null,
    config: row.config || {},
    draftConfig: row.draft_config || null,
    previousConfig: row.previous_config || null,
    publishedAt: row.published_at || null,
    updatedAt: row.updated_at || null
  };
}

function isWithinIstSchedule(row: any, nowMs: number): boolean {
  if (!row.start_date || !row.end_date) return false;
  const start = new Date(row.start_date);
  const end = new Date(row.end_date);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return false;

  if (row.recurrence_type === 'fixed') {
    // Annual recurrence in Asia/Kolkata: compare month-day-time in current year
    const istNow = new Date(nowMs + 5.5 * 60 * 60 * 1000);
    const yr = istNow.getUTCFullYear();
    const sAnnual = new Date(start);
    sAnnual.setUTCFullYear(yr);
    const eAnnual = new Date(end);
    eAnnual.setUTCFullYear(yr);
    if (eAnnual.getTime() < sAnnual.getTime()) {
      eAnnual.setUTCFullYear(yr + 1);
    }
    return nowMs >= sAnnual.getTime() && nowMs <= eAnnual.getTime();
  }

  return nowMs >= start.getTime() && nowMs <= end.getTime();
}

async function ensureDefaultFestivalsSeeded(supabase: any) {
  const { data: existingRows } = await supabase.from('festive_themes').select('id');
  const existingIds = new Set((existingRows || []).map((r: any) => r.id));
  const missing = DEFAULT_FESTIVE_THEMES.filter((t) => !existingIds.has(t.id));
  if (missing.length > 0) {
    await supabase.from('festive_themes').upsert(
      missing.map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        is_custom: false,
        is_active: false,
        manual_override: false,
        status: 'inactive',
        priority: t.priority,
        recurrence_type: t.recurrenceType,
        start_date: null,
        end_date: null,
        config: t.config,
        updated_at: new Date().toISOString()
      })),
      { onConflict: 'id' }
    );
  }
}

export function createFestiveRouter({ authenticateAdmin }: FestiveRouterDeps) {
  const router = Router();

  // Public: Get Currently Active Primary Festival Theme (only 1 active theme at a time)
  router.get('/api/festive/active', async (_req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) {
      return res.json({ activeTheme: null });
    }
    try {
      const { data: rows, error } = await supabase
        .from('festive_themes')
        .select('*')
        .order('priority', { ascending: true });

      if (error || !rows || rows.length === 0) {
        return res.json({ activeTheme: null });
      }

      const nowMs = Date.now();
      // 1. Manual override takes top priority
      const manual = rows.find((r: any) => r.manual_override && r.is_active);
      if (manual) {
        return res.json({ activeTheme: mapFestiveRow(manual) });
      }

      // 2. Otherwise check scheduled themes in Asia/Kolkata
      const scheduled = rows
        .filter((r: any) => r.status === 'scheduled' || r.is_active)
        .filter((r: any) => isWithinIstSchedule(r, nowMs))
        .sort((a: any, b: any) => Number(a.priority ?? 10) - Number(b.priority ?? 10));

      return res.json({
        activeTheme: scheduled[0] ? mapFestiveRow(scheduled[0]) : null
      });
    } catch {
      return res.json({ activeTheme: null });
    }
  });

  // Admin: List All 24+ Festival Themes
  router.get('/api/cms/festive', authenticateAdmin, async (_req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    try {
      await ensureDefaultFestivalsSeeded(supabase);
      const { data, error } = await supabase
        .from('festive_themes')
        .select('*')
        .order('priority', { ascending: true })
        .order('name', { ascending: true });

      if (error) return res.status(500).json({ error: error.message });
      res.json({ themes: (data || []).map(mapFestiveRow) });
    } catch (err: any) {
      res.status(500).json({ error: err?.message || 'Failed to load festive themes.' });
    }
  });

  // Admin: Create Custom Festival Theme
  router.post('/api/cms/festive', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const body = req.body || {};
    if (!body.name || typeof body.name !== 'string' || !body.name.trim()) {
      return res.status(400).json({ error: 'Festival name is required.' });
    }

    const baseSlug = body.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = `custom-${baseSlug || 'fest'}-${Date.now().toString().slice(-5)}`;

    const baseDefault = DEFAULT_FESTIVE_THEMES[0].config;
    const payload = {
      id,
      name: body.name.trim().slice(0, 100),
      slug: id,
      is_custom: true,
      is_active: false,
      manual_override: false,
      status: 'inactive',
      priority: Number.isFinite(Number(body.priority)) ? Number(body.priority) : 20,
      recurrence_type: body.recurrenceType || 'none',
      start_date: body.startDate || null,
      end_date: body.endDate || null,
      config: body.config || baseDefault,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase.from('festive_themes').insert(payload).select('*').single();
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ success: true, theme: mapFestiveRow(data) });
  });

  // Admin: Save Draft or Publish Theme Configuration
  router.put('/api/cms/festive/:id', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { id } = req.params;
    const { data: existing, error: fetchErr } = await supabase
      .from('festive_themes')
      .select('*')
      .eq('id', id)
      .single();
    if (fetchErr || !existing) return res.status(404).json({ error: 'Festival theme not found.' });

    const body = req.body || {};
    const nowIso = new Date().toISOString();

    if (body.saveAsDraft) {
      const { data, error } = await supabase
        .from('festive_themes')
        .update({
          draft_config: body.config || existing.config,
          updated_at: nowIso
        })
        .eq('id', id)
        .select('*')
        .single();
      if (error) return res.status(500).json({ error: error.message });
      return res.json({ success: true, theme: mapFestiveRow(data) });
    }

    const activateNow = Boolean(body.isActive || body.manualOverride);
    if (activateNow) {
      // Only 1 primary theme active at a time
      await supabase
        .from('festive_themes')
        .update({ is_active: false, manual_override: false })
        .neq('id', id);
    }

    const nextStatus = activateNow
      ? 'active'
      : body.startDate && body.endDate
        ? 'scheduled'
        : body.status || existing.status || 'inactive';

    const { data, error } = await supabase
      .from('festive_themes')
      .update({
        name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : existing.name,
        priority: body.priority !== undefined ? Number(body.priority) : existing.priority,
        recurrence_type: body.recurrenceType || existing.recurrence_type,
        start_date: body.startDate !== undefined ? body.startDate || null : existing.start_date,
        end_date: body.endDate !== undefined ? body.endDate || null : existing.end_date,
        is_active: activateNow,
        manual_override: activateNow,
        status: nextStatus,
        previous_config: existing.config,
        config: body.config || existing.draft_config || existing.config,
        draft_config: null,
        published_at: nowIso,
        updated_at: nowIso
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, theme: mapFestiveRow(data) });
  });

  // Admin: 1-Click Activate Theme (deactivates all other manual overrides)
  router.post('/api/cms/festive/:id/activate', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { id } = req.params;
    const nowIso = new Date().toISOString();

    await supabase
      .from('festive_themes')
      .update({ is_active: false, manual_override: false, status: 'inactive' })
      .eq('is_active', true);

    const { data, error } = await supabase
      .from('festive_themes')
      .update({
        is_active: true,
        manual_override: true,
        status: 'active',
        published_at: nowIso,
        updated_at: nowIso
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, theme: mapFestiveRow(data) });
  });

  // Admin: Deactivate Theme
  router.post('/api/cms/festive/:id/deactivate', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { id } = req.params;
    const { data, error } = await supabase
      .from('festive_themes')
      .update({
        is_active: false,
        manual_override: false,
        status: 'inactive',
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, theme: mapFestiveRow(data) });
  });

  // Admin: Duplicate Theme
  router.post('/api/cms/festive/:id/duplicate', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { data: src, error: fetchErr } = await supabase
      .from('festive_themes')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (fetchErr || !src) return res.status(404).json({ error: 'Theme not found.' });

    const copyId = `custom-${src.id}-${Date.now().toString().slice(-4)}`;
    const { data, error } = await supabase
      .from('festive_themes')
      .insert({
        id: copyId,
        name: `${src.name} (Copy)`,
        slug: copyId,
        is_custom: true,
        is_active: false,
        manual_override: false,
        status: 'inactive',
        priority: Number(src.priority ?? 10) + 1,
        recurrence_type: src.recurrence_type,
        config: src.config,
        updated_at: new Date().toISOString()
      })
      .select('*')
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ success: true, theme: mapFestiveRow(data) });
  });

  // Admin: Reset Preconfigured Theme to Default
  router.post('/api/cms/festive/:id/reset', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const def = DEFAULT_FESTIVE_THEMES.find((t) => t.id === req.params.id);
    if (!def) return res.status(400).json({ error: 'Only preconfigured themes can be reset to defaults.' });

    const { data, error } = await supabase
      .from('festive_themes')
      .update({
        config: def.config,
        draft_config: null,
        priority: def.priority,
        recurrence_type: def.recurrenceType,
        updated_at: new Date().toISOString()
      })
      .eq('id', def.id)
      .select('*')
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, theme: mapFestiveRow(data) });
  });

  // Admin: Restore Previous Theme Configuration
  router.post('/api/cms/festive/:id/restore', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { data: existing, error: fetchErr } = await supabase
      .from('festive_themes')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (fetchErr || !existing || !existing.previous_config) {
      return res.status(400).json({ error: 'No previous configuration available to restore.' });
    }

    const { data, error } = await supabase
      .from('festive_themes')
      .update({
        config: existing.previous_config,
        previous_config: existing.config,
        draft_config: null,
        updated_at: new Date().toISOString()
      })
      .eq('id', req.params.id)
      .select('*')
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, theme: mapFestiveRow(data) });
  });

  // Admin: Delete Custom Theme
  router.delete('/api/cms/festive/:id', authenticateAdmin, async (req: Request, res: Response) => {
    const supabase = createSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: 'Supabase admin client not configured.' });

    const { error } = await supabase
      .from('festive_themes')
      .delete()
      .eq('id', req.params.id)
      .eq('is_custom', true);

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  return router;
}
