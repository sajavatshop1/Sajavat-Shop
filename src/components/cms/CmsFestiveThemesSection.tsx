import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Plus,
  Edit3,
  Copy,
  RotateCcw,
  Trash2,
  Power,
  PowerOff,
  Calendar,
  Monitor,
  Tablet,
  Smartphone,
  ArrowLeft,
  Save,
  Send,
  History,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sliders
} from 'lucide-react';
import {
  FestivePlacementSettings,
  FestivePresetLevel,
  FestiveThemeRecord
} from '../../types';
import { applyIntensityPreset } from '../../data/festiveThemes';
import { FestiveSvgMotif } from '../festive/FestiveArtwork';
import { FestivePlacementLayer } from '../festive/FestiveOverlayEngine';
import { ImageUploadField } from './ImageUploadField';

interface CmsFestiveThemesSectionProps {
  authToken: string;
}

const PLACEMENT_LABELS: Array<{ key: keyof FestivePlacementSettings; label: string }> = [
  { key: 'header', label: 'Website Header' },
  { key: 'navbar', label: 'Navigation Bar' },
  { key: 'hero', label: 'Homepage Hero Section' },
  { key: 'banners', label: 'Promotional Banners' },
  { key: 'productImages', label: 'Product Image Containers' },
  { key: 'productListings', label: 'Product Listing Pages' },
  { key: 'productDetails', label: 'Product Detail Pages' },
  { key: 'sectionCorners', label: 'Section Corners' },
  { key: 'footer', label: 'Footer' },
  { key: 'backgroundOverlay', label: 'Website Background Overlay' }
];

export const CmsFestiveThemesSection: React.FC<CmsFestiveThemesSectionProps> = ({ authToken }) => {
  const [themes, setThemes] = useState<FestiveThemeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'scheduled' | 'inactive'>('all');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Editor & Live Preview state
  const [editing, setEditing] = useState<FestiveThemeRecord | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewSection, setPreviewSection] = useState<'hero' | 'header' | 'productImages' | 'footer'>('hero');
  const [newCustomName, setNewCustomName] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadThemes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/cms/festive', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load festive themes.');
      setThemes(data.themes || []);
    } catch (err: any) {
      showNotice('error', err?.message || 'Unable to load festive themes.');
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    loadThemes();
  }, [loadThemes]);

  const handleToggleActive = async (theme: FestiveThemeRecord) => {
    setSaving(true);
    try {
      const endpoint = theme.isActive
        ? `/api/cms/festive/${theme.id}/deactivate`
        : `/api/cms/festive/${theme.id}/activate`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to update theme.');
      showNotice(
        'success',
        theme.isActive
          ? `${theme.name} deactivated. Storefront returned to default appearance.`
          : `${theme.name} is now live on the website!`
      );
      await loadThemes();
    } catch (err: any) {
      showNotice('error', err?.message || 'Action failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      const res = await fetch(`/api/cms/festive/${id}/duplicate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Duplicate failed.');
      showNotice('success', 'Theme duplicated.');
      await loadThemes();
    } catch (err: any) {
      showNotice('error', err?.message || 'Duplicate failed.');
    }
  };

  const handleReset = async (id: string) => {
    if (!confirm('Reset this festival theme to its original default decorations?')) return;
    try {
      const res = await fetch(`/api/cms/festive/${id}/reset`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Reset failed.');
      showNotice('success', 'Reset to default settings.');
      await loadThemes();
    } catch (err: any) {
      showNotice('error', err?.message || 'Reset failed.');
    }
  };

  const handleDeleteCustom = async (id: string) => {
    if (!confirm('Delete this custom festival theme?')) return;
    try {
      const res = await fetch(`/api/cms/festive/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Delete failed.');
      showNotice('success', 'Custom theme deleted.');
      await loadThemes();
    } catch (err: any) {
      showNotice('error', err?.message || 'Delete failed.');
    }
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/cms/festive', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ name: newCustomName.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to create theme.');
      setCreateModalOpen(false);
      setNewCustomName('');
      await loadThemes();
      setEditing(data.theme);
    } catch (err: any) {
      showNotice('error', err?.message || 'Create failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEditor = async (saveAsDraft: boolean) => {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/cms/festive/${editing.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
          name: editing.name,
          priority: editing.priority,
          recurrenceType: editing.recurrenceType,
          startDate: editing.startDate,
          endDate: editing.endDate,
          isActive: editing.isActive,
          manualOverride: editing.manualOverride,
          config: editing.config,
          saveAsDraft
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save theme.');
      showNotice('success', saveAsDraft ? 'Saved as draft (live site unchanged).' : 'Theme published!');
      setEditing(data.theme);
      await loadThemes();
    } catch (err: any) {
      showNotice('error', err?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleRestorePrevious = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/cms/festive/${editing.id}/restore`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'No previous configuration saved.');
      setEditing(data.theme);
      showNotice('success', 'Previous theme configuration restored.');
      await loadThemes();
    } catch (err: any) {
      showNotice('error', err?.message || 'Restore failed.');
    } finally {
      setSaving(false);
    }
  };

  const activeTheme = themes.find((t) => t.isActive);
  const filteredThemes = themes.filter((t) => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return t.name.toLowerCase().includes(q) || t.config.tagline.toLowerCase().includes(q);
    }
    return true;
  });

  // EDITOR & LIVE PREVIEW VIEW
  if (editing) {
    const cfg = editing.config;
    const updateCfg = (patch: Partial<FestiveThemeRecord['config']>) =>
      setEditing((prev) => (prev ? { ...prev, config: { ...prev.config, ...patch } } : prev));

    return (
      <div className="space-y-5 pb-12">
        {/* Sticky Header */}
        <div className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-stone-200 -mx-4 px-4 sm:-mx-6 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium text-stone-700 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Festivals
            </button>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-stone-900">{editing.name} Theme Studio</h2>
              <p className="text-[11px] text-stone-500">Asia/Kolkata scheduling · Non-intrusive decorative layers</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {editing.previousConfig && (
              <button
                type="button"
                disabled={saving}
                onClick={handleRestorePrevious}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium text-stone-700 cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                Restore Previous
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveEditor(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#800020] text-[#800020] bg-white text-xs font-semibold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveEditor(false)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#800020] hover:bg-[#66001A] text-white text-xs font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {saving ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </div>

        {notice && (
          <div
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs border ${
              notice.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {notice.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {notice.text}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Controls */}
          <div className="xl:col-span-6 space-y-5 text-xs">
            {/* Intensity Presets */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DDD0] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#1A1614] flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-[#800020]" />
                  Decoration Intensity Preset
                </h3>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.animationsEnabled}
                    onChange={(e) => updateCfg({ animationsEnabled: e.target.checked })}
                    className="accent-[#800020]"
                  />
                  <span>Animations enabled</span>
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['minimal', 'balanced', 'festive'] as FestivePresetLevel[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => updateCfg(applyIntensityPreset(cfg, preset))}
                    className={`py-2 px-3 rounded-xl border font-semibold capitalize cursor-pointer ${
                      cfg.preset === preset
                        ? 'bg-[#800020] text-white border-[#800020]'
                        : 'bg-[#FAF7F2] text-[#5E5852] border-[#E5DDD0]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block font-medium mb-1">Decoration Size ({cfg.decorationSize}x)</label>
                  <input
                    type="range"
                    min={0.6}
                    max={1.5}
                    step={0.05}
                    value={cfg.decorationSize}
                    onChange={(e) => updateCfg({ decorationSize: Number(e.target.value) })}
                    className="w-full accent-[#800020]"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Opacity ({Math.round(cfg.opacity * 100)}%)</label>
                  <input
                    type="range"
                    min={0.2}
                    max={1}
                    step={0.05}
                    value={cfg.opacity}
                    onChange={(e) => updateCfg({ opacity: Number(e.target.value) })}
                    className="w-full accent-[#800020]"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Particle Density ({cfg.particleDensity}%)</label>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={cfg.particleDensity}
                    onChange={(e) => updateCfg({ particleDensity: Number(e.target.value) })}
                    className="w-full accent-[#800020]"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Animation Speed ({cfg.animationSpeed}x)</label>
                  <input
                    type="range"
                    min={0.5}
                    max={2}
                    step={0.1}
                    value={cfg.animationSpeed}
                    onChange={(e) => updateCfg({ animationSpeed: Number(e.target.value) })}
                    className="w-full accent-[#800020]"
                  />
                </div>
              </div>
            </div>

            {/* Individual Decorative Elements + Custom Asset Upload */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DDD0] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#1A1614]">Decorative Elements</h3>
                <button
                  type="button"
                  onClick={() =>
                    updateCfg({
                      elements: [
                        ...cfg.elements,
                        {
                          id: `custom-el-${Date.now()}`,
                          label: 'Custom Decoration',
                          kind: 'custom_image',
                          enabled: true,
                          position: 'top-right',
                          customImageUrl: ''
                        }
                      ]
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-[#800020] font-semibold cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Custom SVG/PNG
                </button>
              </div>

              <div className="space-y-2">
                {cfg.elements.map((el, idx) => (
                  <div key={el.id} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-2 font-semibold text-[#1A1614] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={el.enabled}
                          onChange={(e) => {
                            const next = [...cfg.elements];
                            next[idx] = { ...el, enabled: e.target.checked };
                            updateCfg({ elements: next });
                          }}
                          className="accent-[#800020]"
                        />
                        {el.label}
                      </label>
                      <select
                        value={el.position}
                        onChange={(e) => {
                          const next = [...cfg.elements];
                          next[idx] = { ...el, position: e.target.value as any };
                          updateCfg({ elements: next });
                        }}
                        className="px-2 py-1 rounded-lg border border-[#E5DDD0] bg-white text-[11px]"
                      >
                        <option value="top-strip">Top Strip</option>
                        <option value="top-left">Top Left</option>
                        <option value="top-right">Top Right</option>
                        <option value="bottom-left">Bottom Left</option>
                        <option value="bottom-right">Bottom Right</option>
                      </select>
                    </div>
                    {el.kind === 'custom_image' && (
                      <ImageUploadField
                        label="Custom Asset (PNG/SVG/WebP)"
                        value={el.customImageUrl || ''}
                        authToken={authToken}
                        onChange={(url) => {
                          const next = [...cfg.elements];
                          next[idx] = { ...el, customImageUrl: url };
                          updateCfg({ elements: next });
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 10 Independent Placement Toggles + Mobile Settings */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DDD0] space-y-3">
              <h3 className="text-sm font-semibold text-[#1A1614]">Decoration Placement Controls</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PLACEMENT_LABELS.map((pl) => (
                  <label
                    key={pl.key}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] cursor-pointer"
                  >
                    <span>{pl.label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(cfg.placements[pl.key])}
                      onChange={(e) =>
                        updateCfg({
                          placements: { ...cfg.placements, [pl.key]: e.target.checked }
                        })
                      }
                      className="accent-[#800020]"
                    />
                  </label>
                ))}
              </div>

              <div className="pt-2 border-t border-[#E5DDD0] grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.mobileHideCorners}
                    onChange={(e) => updateCfg({ mobileHideCorners: e.target.checked })}
                    className="accent-[#800020]"
                  />
                  <span>Hide corner motifs on mobile</span>
                </label>
                <div>
                  <label className="block mb-1">Mobile Particle Density ({Math.round(cfg.mobileParticleScale * 100)}%)</label>
                  <input
                    type="range"
                    min={0.2}
                    max={1}
                    step={0.05}
                    value={cfg.mobileParticleScale}
                    onChange={(e) => updateCfg({ mobileParticleScale: Number(e.target.value) })}
                    className="w-full accent-[#800020]"
                  />
                </div>
              </div>
            </div>

            {/* Optional Festival Logo & Banner + Asia/Kolkata Scheduling */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DDD0] space-y-4">
              <h3 className="text-sm font-semibold text-[#1A1614] flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#800020]" />
                Festival Schedule (Asia/Kolkata) &amp; Custom Media
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Start Date &amp; Time (IST)</label>
                  <input
                    type="datetime-local"
                    value={editing.startDate ? editing.startDate.slice(0, 16) : ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        startDate: e.target.value ? new Date(e.target.value).toISOString() : null
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">End Date &amp; Time (IST)</label>
                  <input
                    type="datetime-local"
                    value={editing.endDate ? editing.endDate.slice(0, 16) : ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        endDate: e.target.value ? new Date(e.target.value).toISOString() : null
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Recurrence</label>
                  <select
                    value={editing.recurrenceType}
                    onChange={(e) => setEditing({ ...editing, recurrenceType: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                  >
                    <option value="fixed">Annual Fixed Date</option>
                    <option value="lunar">Lunar Calendar (Editable Annual)</option>
                    <option value="none">One-Time</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Overlap Priority (1 = highest)</label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={editing.priority}
                    onChange={(e) => setEditing({ ...editing, priority: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) =>
                    setEditing({ ...editing, isActive: e.target.checked, manualOverride: e.target.checked })
                  }
                  className="accent-[#800020]"
                />
                <span className="font-medium">Manual activation override (activate immediately on Publish)</span>
              </label>

              <ImageUploadField
                label="Optional Festival Logo Override"
                value={cfg.customLogoUrl || ''}
                authToken={authToken}
                onChange={(url) => updateCfg({ customLogoUrl: url })}
              />
            </div>
          </div>

          {/* Right Live Preview System */}
          <div className="xl:col-span-6 bg-white p-5 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4 sticky top-16">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-serif font-semibold text-[#1A1614]">Live Theme Preview</h3>
                <p className="text-[11px] text-[#5E5852]">Preview changes safely before publishing live.</p>
              </div>
              <div className="flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-[#E5DDD0]">
                {(
                  [
                    { id: 'desktop', icon: Monitor },
                    { id: 'tablet', icon: Tablet },
                    { id: 'mobile', icon: Smartphone }
                  ] as const
                ).map(({ id, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPreviewDevice(id)}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      previewDevice === id ? 'bg-[#800020] text-white' : 'text-[#5E5852]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                [
                  { id: 'hero', label: 'Hero Section' },
                  { id: 'header', label: 'Header' },
                  { id: 'productImages', label: 'Product Card' },
                  { id: 'footer', label: 'Footer' }
                ] as const
              ).map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setPreviewSection(sec.id)}
                  className={`px-3 py-1 rounded-lg border cursor-pointer ${
                    previewSection === sec.id
                      ? 'bg-[#1F1D1B] text-white border-[#1F1D1B]'
                      : 'bg-[#FAF7F2] text-[#5E5852] border-[#E5DDD0]'
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5DDD0] flex justify-center">
              <div
                className={`w-full transition-all ${
                  previewDevice === 'mobile'
                    ? 'max-w-[340px]'
                    : previewDevice === 'tablet'
                      ? 'max-w-[540px]'
                      : 'w-full'
                }`}
              >
                <div className="relative h-72 rounded-xl overflow-hidden border border-[#D8D1C7] bg-[#FFFDF9] flex items-center justify-center">
                  <FestivePlacementLayer
                    placement={previewSection}
                    overrideTheme={editing}
                    forcePreviewMobile={previewDevice === 'mobile'}
                  />
                  <div className="relative z-10 text-center p-6 space-y-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#9C6B3F] font-semibold">
                      Sajavat Storefront ({previewSection})
                    </span>
                    <h4 className="font-serif text-2xl text-[#1F1D1B]">
                      Heirloom Décor &amp; Festive Artistry
                    </h4>
                    <p className="text-xs text-[#5E5852]">
                      Original Sajavat colours, typography, and buttons remain untouched.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E5DDD0] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#800020] font-semibold">
            Seasonal Storefront Layers
          </p>
          <h2 className="text-2xl font-serif font-semibold text-[#1A1614] mt-0.5">
            Festive Theme Management
          </h2>
          <p className="text-xs text-[#5E5852] mt-1">
            24 preconfigured Indian &amp; global festival themes with one-click activation, placement controls, and IST scheduling.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Custom Theme
          </button>
          <button
            type="button"
            onClick={loadThemes}
            className="p-2.5 rounded-xl border border-[#E5DDD0] text-[#5E5852] hover:text-[#1A1614] cursor-pointer"
            title="Refresh themes"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {activeTheme && (
        <div className="p-4 rounded-2xl bg-[#800020]/5 border border-[#800020]/25 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#D4AF37]" />
            <div className="text-xs">
              <span className="font-semibold text-[#800020] uppercase tracking-wider text-[10px]">Live on Storefront</span>
              <p className="font-serif text-base font-semibold text-[#1A1614]">{activeTheme.name}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleToggleActive(activeTheme)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#800020] text-[#800020] text-xs font-semibold cursor-pointer"
          >
            <PowerOff className="w-3.5 h-3.5" />
            Deactivate Theme
          </button>
        </div>
      )}

      {notice && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-medium border ${
            notice.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {notice.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {notice.text}
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search 24 festivals (Diwali, Christmas, Holi, Eid...)"
          className="px-3.5 py-2 rounded-xl border border-[#E5DDD0] bg-white text-xs w-72"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="px-3 py-2 rounded-xl border border-[#E5DDD0] bg-white text-xs"
        >
          <option value="all">All Statuses ({themes.length})</option>
          <option value="active">Active</option>
          <option value="scheduled">Scheduled</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Festival Preview Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredThemes.map((t) => {
          const leadMotif = t.config.elements?.[0]?.kind || 'sparkle_crest';
          return (
            <div
              key={t.id}
              className={`bg-white rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                t.isActive ? 'border-[#800020] ring-1 ring-[#800020]/30 shadow-sm' : 'border-[#E5DDD0]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] flex items-center justify-center shrink-0">
                    <FestiveSvgMotif
                      kind={leadMotif}
                      accentColor={t.config.accentColor}
                      secondaryColor={t.config.secondaryColor}
                      animated={false}
                      className="w-8 h-8"
                    />
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      t.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : t.status === 'scheduled'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {t.isActive ? 'Active' : t.status}
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-base font-semibold text-[#1A1614]">{t.name}</h3>
                  <p className="text-[11px] text-[#5E5852] line-clamp-2 mt-0.5">{t.config.tagline}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E5DDD0] flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleToggleActive(t)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    t.isActive
                      ? 'bg-red-50 text-red-700 hover:bg-red-100'
                      : 'bg-[#800020] text-white hover:bg-[#66001A]'
                  }`}
                >
                  {t.isActive ? <PowerOff className="w-3 h-3" /> : <Power className="w-3 h-3" />}
                  {t.isActive ? 'Deactivate' : 'Activate'}
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditing(t)}
                    className="p-1.5 rounded-lg hover:bg-[#FAF7F2] text-[#800020] cursor-pointer"
                    title="Edit & Live Preview"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(t.id)}
                    className="p-1.5 rounded-lg hover:bg-[#FAF7F2] text-[#5E5852] cursor-pointer"
                    title="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {!t.isCustom ? (
                    <button
                      type="button"
                      onClick={() => handleReset(t.id)}
                      className="p-1.5 rounded-lg hover:bg-[#FAF7F2] text-[#5E5852] cursor-pointer"
                      title="Reset to default"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustom(t.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
                      title="Delete custom theme"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Custom Theme Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-[120] bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateCustom}
            className="bg-white w-full max-w-md rounded-2xl border border-[#E5DDD0] p-6 space-y-4 text-xs"
          >
            <h3 className="font-serif text-lg font-semibold text-[#1A1614]">Create Custom Festival Theme</h3>
            <div>
              <label className="block font-medium mb-1">Festival / Occasion Name *</label>
              <input
                type="text"
                required
                value={newCustomName}
                onChange={(e) => setNewCustomName(e.target.value)}
                placeholder="e.g., Onam, Pongal, Summer Solstice"
                className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E5DDD0]"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-[#800020] text-white font-semibold">
                Create &amp; Customize
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
