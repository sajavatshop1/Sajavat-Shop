import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus,
  Monitor,
  Tablet,
  Smartphone,
  Upload,
  Trash2,
  Edit3,
  Copy,
  History,
  Calendar as CalendarIcon,
  BarChart3,
  Palette,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Link2,
  GripVertical,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
  Award,
  TrendingDown,
  Save
} from 'lucide-react';
import {
  BannerPlacement,
  BannerStatus,
  BannerStyleConfig,
  BannerVersionSnapshot,
  BrandingDesignConfig,
  PromoBanner,
  PromoCampaignPerformance,
  SiteSettings
} from '../../types';
import { BannerCreativeRenderer } from '../PromotionsEngine';

interface CmsBrandingBannerStudioProps {
  authToken: string;
  siteSettings?: SiteSettings;
  onSaveSiteSettings?: (next: SiteSettings) => Promise<void> | void;
}

type StudioTab = 'workspace' | 'editor' | 'calendar' | 'branding' | 'performance';

const PLACEMENT_OPTIONS: Array<{
  id: BannerPlacement;
  label: string;
  desc: string;
  zone: string;
}> = [
  { id: 'homepage_hero', label: 'Homepage Hero', desc: 'Top focal showcase above the fold', zone: 'TOP' },
  { id: 'homepage_secondary', label: 'Homepage Promotional', desc: 'Mid-page editorial campaign slot', zone: 'MID' },
  { id: 'category_page', label: 'Category Pages', desc: 'Above category product grids', zone: 'CAT' },
  { id: 'product_page', label: 'Product Pages', desc: 'Contextual offer on product detail', zone: 'PDP' },
  { id: 'collection_page', label: 'Collection Pages', desc: 'Curated seasonal collections', zone: 'COL' },
  { id: 'special_offer', label: 'Special Offer Section', desc: 'High-intent festive deals block', zone: 'OFFER' },
  { id: 'promotional_section', label: 'Promotional Section', desc: 'Lower homepage showcase strip', zone: 'LOWER' },
  { id: 'custom', label: 'Custom Placement', desc: 'Targeted custom storefront slot', zone: 'CUSTOM' }
];

const CATEGORIES = [
  'diyas-candle-holders',
  'candles-fragrance',
  'festive-decorations',
  'home-accents',
  'table-decor',
  'gifts-hampers'
];

const DEFAULT_STYLE: BannerStyleConfig = {
  imagePosition: 'center',
  textAlign: 'left',
  contentVerticalAlign: 'center',
  ctaPosition: 'below',
  textColor: '#FFFFFF',
  headingSize: 'lg',
  overlayColor: '#1A1614',
  overlayOpacity: 60,
  bannerHeight: 'medium',
  bannerWidth: 'contained',
  borderRadius: '2xl',
  ctaBgColor: '#800020',
  ctaTextColor: '#FFFFFF',
  badgeText: '',
  discountLabel: ''
};

const DEFAULT_BRANDING: BrandingDesignConfig = {
  primaryColor: '#800020',
  secondaryColor: '#D4AF37',
  headingFont: 'Cormorant Garamond',
  bodyFont: 'Plus Jakarta Sans',
  buttonStyle: 'pill',
  ctaBgColor: '#800020',
  ctaTextColor: '#FFFFFF',
  borderRadius: '2xl',
  promoBadgeBg: '#D4AF37',
  promoBadgeText: '#1A1614',
  discountLabelBg: '#800020',
  discountLabelText: '#FFFFFF'
};

// Client-side image optimization & compression before upload
async function optimizeBannerImage(
  file: File,
  maxWidth: number
): Promise<{ base64: string; mimeType: string; width: number; height: number; compressedKb: number }> {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (!validTypes.includes(file.type)) {
    throw new Error('Unsupported format. Please upload JPG, PNG, WebP, or AVIF.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Image exceeds 10 MB limit.');
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = bitmapUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const targetW = Math.round(img.width * scale);
    const targetH = Math.round(img.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outputMime = 'image/webp';
    const dataUrl = canvas.toDataURL(outputMime, 0.85);
    const compressedKb = Math.round((dataUrl.length * 3) / 4 / 1024);
    return { base64: dataUrl, mimeType: outputMime, width: targetW, height: targetH, compressedKb };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export const CmsBrandingBannerStudio: React.FC<CmsBrandingBannerStudioProps> = ({
  authToken,
  siteSettings,
  onSaveSiteSettings
}) => {
  const [studioTab, setStudioTab] = useState<StudioTab>('workspace');
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [performance, setPerformance] = useState<PromoCampaignPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filters & Bulk selection
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BannerStatus>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  // Confirm modals & Version History
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [historyBanner, setHistoryBanner] = useState<PromoBanner | null>(null);

  // Editor & Live Preview Studio state
  const [editorStep, setEditorStep] = useState<number>(1);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [uploadingSlot, setUploadingSlot] = useState<'desktop' | 'mobile' | null>(null);
  const [urlCheckResult, setUrlCheckResult] = useState<{ valid: boolean; reason: string } | null>(null);
  const [draft, setDraft] = useState<Partial<PromoBanner>>({
    internalName: '',
    title: '',
    subtitle: '',
    description: '',
    desktopImage: '',
    mobileImage: '',
    altText: '',
    ctaText: 'Explore Collection',
    ctaUrl: '/shop',
    placement: 'homepage_secondary',
    targetCategory: '',
    status: 'draft',
    isActive: false,
    priority: 10,
    campaignTag: '',
    abGroupId: '',
    abVariantLabel: 'A',
    abTrafficSplit: 50,
    styleConfig: { ...DEFAULT_STYLE }
  });

  // Calendar state
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // Branding controls state
  const [branding, setBranding] = useState<BrandingDesignConfig>(() => ({
    ...DEFAULT_BRANDING,
    ...(siteSettings?.brandingDesign || {})
  }));

  // Performance filters
  const [perfPlacement, setPerfPlacement] = useState<string>('all');
  const [perfCampaignTag, setPerfCampaignTag] = useState<string>('all');
  const [perfStatus, setPerfStatus] = useState<string>('all');
  const [perfStart, setPerfStart] = useState('');
  const [perfEnd, setPerfEnd] = useState('');

  useEffect(() => {
    if (siteSettings?.brandingDesign) {
      setBranding({ ...DEFAULT_BRANDING, ...siteSettings.brandingDesign });
    }
  }, [siteSettings?.brandingDesign]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const perfParams = new URLSearchParams({
        type: 'banner',
        status: perfStatus,
        placement: perfPlacement,
        campaignTag: perfCampaignTag
      });
      if (perfStart) perfParams.set('startDate', perfStart);
      if (perfEnd) perfParams.set('endDate', perfEnd);

      const headers = { Authorization: `Bearer ${authToken}` };
      const [bRes, pRes] = await Promise.all([
        fetch('/api/cms/promotions/banners', { headers }),
        fetch(`/api/cms/promotions/performance?${perfParams.toString()}`, { headers })
      ]);
      const [bData, pData] = await Promise.all([bRes.json(), pRes.json()]);
      if (bRes.ok) setBanners(bData.banners || []);
      if (pRes.ok) setPerformance(pData.campaigns || []);
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to load banners.');
    } finally {
      setLoading(false);
    }
  }, [authToken, perfStatus, perfPlacement, perfCampaignTag, perfStart, perfEnd]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const startNewBanner = () => {
    setDraft({
      internalName: '',
      title: '',
      subtitle: '',
      description: '',
      desktopImage: '',
      mobileImage: '',
      altText: '',
      ctaText: 'Explore Collection',
      ctaUrl: '/shop',
      placement: 'homepage_secondary',
      targetCategory: '',
      status: 'draft',
      isActive: false,
      priority: banners.length + 1,
      campaignTag: '',
      abGroupId: '',
      abVariantLabel: 'A',
      abTrafficSplit: 50,
      styleConfig: { ...DEFAULT_STYLE }
    });
    setUrlCheckResult(null);
    setEditorStep(1);
    setStudioTab('editor');
  };

  const openBannerInStudio = (b: PromoBanner) => {
    setDraft({
      ...b,
      styleConfig: { ...DEFAULT_STYLE, ...(b.styleConfig || {}) }
    });
    setUrlCheckResult(null);
    setEditorStep(1);
    setStudioTab('editor');
  };

  const handleCreativeFile = async (file: File, slot: 'desktop' | 'mobile') => {
    setUploadingSlot(slot);
    try {
      const optimized = await optimizeBannerImage(file, slot === 'desktop' ? 1920 : 900);
      const res = await fetch('/api/cms/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
          filename: file.name.replace(/\.[^.]+$/, '.webp'),
          contentBase64: optimized.base64,
          mimeType: optimized.mimeType
        })
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || 'Upload failed.');
      setDraft((prev) => ({
        ...prev,
        [slot === 'desktop' ? 'desktopImage' : 'mobileImage']: data.url
      }));
      showNotice(
        'success',
        `${slot === 'desktop' ? 'Desktop' : 'Mobile'} image optimized (${optimized.width}×${optimized.height}, ${optimized.compressedKb} KB) and uploaded.`
      );
    } catch (err: any) {
      showNotice('error', err?.message || 'Image optimization/upload failed.');
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleCheckUrl = async () => {
    try {
      const res = await fetch('/api/cms/promotions/check-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ url: draft.ctaUrl || '' })
      });
      const data = await res.json();
      setUrlCheckResult(data);
    } catch {
      setUrlCheckResult({ valid: false, reason: 'Unable to validate URL.' });
    }
  };

  const saveBannerWithStatus = async (targetStatus: BannerStatus) => {
    if (!draft.title?.trim()) {
      showNotice('error', 'Banner heading is required before saving.');
      return;
    }
    setSaving(true);
    setConfirmPublishOpen(false);
    try {
      const payload = {
        ...draft,
        status: targetStatus,
        isActive: targetStatus === 'active' || targetStatus === 'scheduled'
      };
      const isNew = !draft.id;
      const res = await fetch(
        isNew ? '/api/cms/promotions/banners' : `/api/cms/promotions/banners/${draft.id}`,
        {
          method: isNew ? 'POST' : 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`
          },
          body: JSON.stringify(payload)
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save banner.');
      showNotice(
        'success',
        targetStatus === 'draft' ? 'Banner saved as draft.' : 'Banner published successfully!'
      );
      await loadData();
      setStudioTab('workspace');
    } catch (err: any) {
      showNotice('error', err?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      const res = await fetch(`/api/cms/promotions/banners/${id}/duplicate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Duplicate failed.');
      showNotice('success', 'Banner duplicated as draft.');
      await loadData();
    } catch (err: any) {
      showNotice('error', err?.message || 'Duplicate failed.');
    }
  };

  const handleRestoreVersion = async (bannerId: string, versionId: string) => {
    try {
      const res = await fetch(`/api/cms/promotions/banners/${bannerId}/restore-version`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ versionId })
      });
      if (!res.ok) throw new Error('Restore failed.');
      showNotice('success', 'Banner version restored.');
      setHistoryBanner(null);
      await loadData();
    } catch (err: any) {
      showNotice('error', err?.message || 'Restore failed.');
    }
  };

  const handleBulkStatus = async (status: BannerStatus) => {
    if (selectedIds.length === 0) return;
    try {
      const res = await fetch('/api/cms/promotions/banners/bulk-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ ids: selectedIds, status })
      });
      if (!res.ok) throw new Error('Bulk update failed.');
      showNotice('success', `Updated ${selectedIds.length} banner(s) to ${status}.`);
      setSelectedIds([]);
      await loadData();
    } catch (err: any) {
      showNotice('error', err?.message || 'Bulk update failed.');
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDeleteId) return;
    try {
      const res = await fetch(`/api/cms/promotions/banners/${confirmDeleteId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Delete failed.');
      showNotice('success', 'Banner deleted.');
      setConfirmDeleteId(null);
      await loadData();
    } catch (err: any) {
      showNotice('error', err?.message || 'Delete failed.');
    }
  };

  // Drag-and-drop priority reorder
  const handleDropReorder = async (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    const list = [...banners];
    const fromIdx = list.findIndex((b) => b.id === draggedId);
    const toIdx = list.findIndex((b) => b.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    const reindexed = list.map((b, idx) => ({ ...b, priority: idx + 1 }));
    setBanners(reindexed);
    setDraggedId(null);

    try {
      await Promise.all(
        reindexed.map((b) =>
          fetch(`/api/cms/promotions/banners/${b.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${authToken}`
            },
            body: JSON.stringify({ priority: b.priority })
          })
        )
      );
      showNotice('success', 'Banner display order saved.');
    } catch {
      showNotice('error', 'Failed to persist new order.');
    }
  };

  const handleSaveBranding = async () => {
    if (!siteSettings || !onSaveSiteSettings) return;
    setSaving(true);
    try {
      await onSaveSiteSettings({ ...siteSettings, brandingDesign: branding });
      showNotice('success', 'Brand design configuration saved.');
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to save branding.');
    } finally {
      setSaving(false);
    }
  };

  // Expiry Alerts (expiring within 7 days or already expired while active)
  const expiryAlerts = useMemo(() => {
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    return banners.filter((b) => {
      if (!b.endDate || b.status === 'draft' || b.status === 'inactive') return false;
      const end = new Date(b.endDate).getTime();
      return end - now <= sevenDaysMs;
    });
  }, [banners]);

  const filteredBanners = useMemo(() => {
    return banners.filter((b) => {
      const effectiveStatus = b.status || (b.isActive ? 'active' : 'inactive');
      if (statusFilter !== 'all' && effectiveStatus !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          (b.internalName || '').toLowerCase().includes(q) ||
          b.title.toLowerCase().includes(q) ||
          (b.campaignTag || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [banners, statusFilter, searchQuery]);

  const uniqueCampaignTags = useMemo(
    () => Array.from(new Set(banners.map((b) => b.campaignTag).filter(Boolean))) as string[],
    [banners]
  );

  const bestBanner = useMemo(() => {
    if (performance.length === 0) return null;
    return [...performance].sort((a, b) => b.ctr - a.ctr || b.revenue - a.revenue)[0];
  }, [performance]);

  const lowestBanner = useMemo(() => {
    const withImpressions = performance.filter((p) => p.impressions > 0);
    if (withImpressions.length < 2) return null;
    return [...withImpressions].sort((a, b) => a.ctr - b.ctr)[0];
  }, [performance]);

  const updateStyle = (patch: Partial<BannerStyleConfig>) => {
    setDraft((prev) => ({
      ...prev,
      styleConfig: { ...DEFAULT_STYLE, ...(prev.styleConfig || {}), ...patch }
    }));
  };

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E5DDD0] shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#800020] font-semibold">
            Visual Marketing Studio
          </p>
          <h2 className="text-2xl font-serif font-semibold text-[#1A1614] mt-0.5">
            Branding &amp; Banner Management System
          </h2>
          <p className="text-xs text-[#5E5852] mt-1">
            Design, preview across devices, schedule campaigns, run A/B tests, and monitor banner ROI from one workspace.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={startNewBanner}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-medium transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create New Banner
          </button>
          <button
            type="button"
            onClick={loadData}
            className="p-2.5 rounded-xl border border-[#E5DDD0] text-[#5E5852] hover:text-[#1A1614] cursor-pointer"
            title="Refresh Studio"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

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

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5DDD0] pb-3">
        {(
          [
            { id: 'workspace', label: `Banner Workspace (${banners.length})`, icon: Sparkles },
            { id: 'editor', label: 'Live Preview Studio', icon: Eye },
            { id: 'calendar', label: 'Schedule Calendar', icon: CalendarIcon },
            { id: 'branding', label: 'Branding & Design Controls', icon: Palette },
            { id: 'performance', label: 'Banner Performance', icon: BarChart3 }
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = studioTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStudioTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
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

      {/* 1. WORKSPACE (DRAG-AND-DROP + BULK + EXPIRY ALERTS) */}
      {studioTab === 'workspace' && (
        <div className="space-y-5">
          {expiryAlerts.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 space-y-1">
                <p className="font-semibold">Automatic Expiry Alert ({expiryAlerts.length})</p>
                <p>
                  {expiryAlerts.map((b) => b.internalName || b.title).join(', ')} — scheduled end date is within 7 days or has passed.
                </p>
              </div>
            </div>
          )}

          {/* Search, Status Filter & Bulk Bar */}
          <div className="bg-white p-4 rounded-2xl border border-[#E5DDD0] shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search banner name, heading, tag..."
                className="px-3.5 py-2 rounded-xl border border-[#E5DDD0] text-xs w-64"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 rounded-xl border border-[#E5DDD0] text-xs bg-[#FAF7F2]"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="scheduled">Scheduled</option>
                <option value="draft">Draft</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-[#800020]">{selectedIds.length} selected:</span>
                <button
                  type="button"
                  onClick={() => handleBulkStatus('active')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-medium"
                >
                  Activate
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkStatus('inactive')}
                  className="px-3 py-1.5 rounded-lg bg-stone-700 text-white font-medium"
                >
                  Deactivate
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkStatus('draft')}
                  className="px-3 py-1.5 rounded-lg border border-[#E5DDD0] font-medium"
                >
                  Move to Draft
                </button>
              </div>
            )}
          </div>

          {/* Drag-and-Drop Banner Cards */}
          {filteredBanners.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-[#E5DDD0] text-center space-y-3">
              <Sparkles className="w-8 h-8 text-[#D4AF37] mx-auto" />
              <h3 className="font-serif text-lg font-semibold text-[#1A1614]">No banners found</h3>
              <p className="text-xs text-[#5E5852]">
                Create your first banner using the guided Live Preview Studio.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBanners.map((b) => {
                const status = b.status || (b.isActive ? 'active' : 'inactive');
                const checked = selectedIds.includes(b.id);
                return (
                  <div
                    key={b.id}
                    draggable
                    onDragStart={() => setDraggedId(b.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropReorder(b.id)}
                    className="bg-white p-4 rounded-2xl border border-[#E5DDD0] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#800020]/30 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <GripVertical className="w-4 h-4 text-[#5E5852] cursor-grab shrink-0" />
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked ? [...prev, b.id] : prev.filter((id) => id !== b.id)
                          )
                        }
                        className="accent-[#800020]"
                      />
                      {b.desktopImage ? (
                        <img
                          src={b.desktopImage}
                          alt={b.altText || b.title}
                          className="w-24 h-14 rounded-xl object-cover border border-[#E5DDD0] shrink-0"
                        />
                      ) : (
                        <div className="w-24 h-14 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] flex items-center justify-center text-[10px] text-[#5E5852] shrink-0">
                          No Image
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-serif font-semibold text-base text-[#1A1614] truncate">
                            {b.internalName || b.title}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                              status === 'active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : status === 'scheduled'
                                  ? 'bg-amber-100 text-amber-800'
                                  : status === 'draft'
                                    ? 'bg-stone-100 text-stone-700'
                                    : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {status}
                          </span>
                          {b.campaignTag && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#FAF7F2] border border-[#E5DDD0] text-[#800020]">
                              {b.campaignTag}
                            </span>
                          )}
                          {b.abGroupId && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#D4AF37]/20 text-[#1A1614] font-mono">
                              A/B {b.abVariantLabel || 'A'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#5E5852] truncate mt-0.5">
                          {b.title} · Placement: <strong className="text-[#1A1614]">{b.placement}</strong> · Priority #{b.priority}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openBannerInStudio(b)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#800020] hover:text-white text-xs font-medium transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(b.id)}
                        className="p-2 rounded-xl hover:bg-[#FAF7F2] text-[#5E5852]"
                        title="Duplicate Banner"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setHistoryBanner(b)}
                        className="p-2 rounded-xl hover:bg-[#FAF7F2] text-[#5E5852]"
                        title="Version History"
                      >
                        <History className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(b.id)}
                        className="p-2 rounded-xl hover:bg-red-50 text-red-600"
                        title="Delete Banner"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. LIVE BANNER PREVIEW STUDIO & 7-STEP EDITOR */}
      {studioTab === 'editor' && (
        <div className="space-y-5">
          {/* Guided Step Bar */}
          <div className="bg-white p-3 rounded-2xl border border-[#E5DDD0] flex flex-wrap gap-1.5">
            {[
              { step: 1, label: '1. Identity' },
              { step: 2, label: '2. Creatives' },
              { step: 3, label: '3. Copy & CTA' },
              { step: 4, label: '4. Placement' },
              { step: 5, label: '5. Design & Layout' },
              { step: 6, label: '6. Schedule & A/B' }
            ].map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setEditorStep(s.step)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  editorStep === s.step
                    ? 'bg-[#800020] text-white'
                    : 'bg-[#FAF7F2] text-[#5E5852] hover:text-[#1A1614]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left Form Pane */}
            <div className="xl:col-span-5 bg-white p-5 sm:p-6 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4 text-xs">
              {editorStep === 1 && (
                <div className="space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-[#1A1614]">Step 1: Banner Identity</h3>
                  <div>
                    <label className="block font-medium mb-1">Banner Name (Internal Identification)</label>
                    <input
                      type="text"
                      value={draft.internalName || ''}
                      onChange={(e) => setDraft({ ...draft, internalName: e.target.value })}
                      placeholder="e.g., Diwali Brass Urli Hero 2026"
                      className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Campaign Tag</label>
                    <input
                      type="text"
                      value={draft.campaignTag || ''}
                      onChange={(e) => setDraft({ ...draft, campaignTag: e.target.value })}
                      placeholder="e.g., Diwali 2026, Wedding Gifting"
                      className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Status</label>
                    <select
                      value={draft.status || 'draft'}
                      onChange={(e) => setDraft({ ...draft, status: e.target.value as BannerStatus })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                    >
                      <option value="draft">Draft (Hidden)</option>
                      <option value="active">Active (Live)</option>
                      <option value="scheduled">Scheduled (Future Start)</option>
                      <option value="inactive">Inactive (Paused)</option>
                    </select>
                  </div>
                </div>
              )}

              {editorStep === 2 && (
                <div className="space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-[#1A1614]">
                    Step 2: Drag &amp; Drop Creatives
                  </h3>
                  {(
                    [
                      { slot: 'desktop', label: 'Desktop Creative', rec: 'Recommended: 1920 × 640 px (WebP/JPG/PNG)' },
                      { slot: 'mobile', label: 'Mobile Creative', rec: 'Recommended: 750 × 800 px (WebP/JPG/PNG)' }
                    ] as const
                  ).map(({ slot, label, rec }) => {
                    const currentUrl = slot === 'desktop' ? draft.desktopImage : draft.mobileImage;
                    return (
                      <div key={slot} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="font-semibold text-[#1A1614]">{label}</label>
                          <span className="text-[10px] text-[#5E5852]">{rec}</span>
                        </div>
                        <div
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const f = e.dataTransfer.files?.[0];
                            if (f) handleCreativeFile(f, slot);
                          }}
                          className="p-4 rounded-xl border-2 border-dashed border-[#D8D1C7] bg-[#FAF7F2] text-center space-y-2 hover:border-[#800020]"
                        >
                          <Upload className="w-5 h-5 text-[#800020] mx-auto" />
                          <p className="text-[11px] text-[#5E5852]">
                            {uploadingSlot === slot
                              ? 'Optimizing & uploading...'
                              : 'Drag & drop image here (auto-compressed to WebP)'}
                          </p>
                          <div className="flex justify-center gap-2">
                            <label className="px-3 py-1.5 rounded-lg bg-white border border-[#E5DDD0] cursor-pointer hover:border-[#800020]">
                              {currentUrl ? 'Replace Image' : 'Choose File'}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleCreativeFile(f, slot);
                                }}
                              />
                            </label>
                            {currentUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((prev) => ({
                                    ...prev,
                                    [slot === 'desktop' ? 'desktopImage' : 'mobileImage']: ''
                                  }))
                                }
                                className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                        <input
                          type="text"
                          value={currentUrl || ''}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              [slot === 'desktop' ? 'desktopImage' : 'mobileImage']: e.target.value
                            })
                          }
                          placeholder="Or paste image URL..."
                          className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {editorStep === 3 && (
                <div className="space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-[#1A1614]">Step 3: Copy, SEO Alt &amp; CTA</h3>
                  <div>
                    <label className="block font-medium mb-1">Banner Heading *</label>
                    <input
                      type="text"
                      value={draft.title || ''}
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Subheading / Eyebrow</label>
                    <input
                      type="text"
                      value={draft.subtitle || ''}
                      onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={draft.description || ''}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Alt Text (SEO &amp; Accessibility)</label>
                    <input
                      type="text"
                      value={draft.altText || ''}
                      onChange={(e) => setDraft({ ...draft, altText: e.target.value })}
                      placeholder="Describe the creative for screen readers and search engines"
                      className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium mb-1">CTA Button Text</label>
                      <input
                        type="text"
                        value={draft.ctaText || ''}
                        onChange={(e) => setDraft({ ...draft, ctaText: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Destination URL</label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={draft.ctaUrl || ''}
                          onChange={(e) => setDraft({ ...draft, ctaUrl: e.target.value })}
                          className="flex-1 px-3 py-2 rounded-xl border border-[#E5DDD0]"
                        />
                        <button
                          type="button"
                          onClick={handleCheckUrl}
                          title="Check URL health"
                          className="px-2.5 py-2 rounded-xl border border-[#E5DDD0] hover:border-[#800020]"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                  {urlCheckResult && (
                    <div
                      className={`px-3 py-2 rounded-xl text-[11px] border ${
                        urlCheckResult.valid
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-red-800'
                      }`}
                    >
                      {urlCheckResult.reason}
                    </div>
                  )}
                </div>
              )}

              {editorStep === 4 && (
                <div className="space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-[#1A1614]">
                    Step 4: Visual Placement Selector
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {PLACEMENT_OPTIONS.map((opt) => {
                      const active = draft.placement === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDraft({ ...draft, placement: opt.id })}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            active
                              ? 'border-[#800020] bg-[#800020]/5 ring-1 ring-[#800020]'
                              : 'border-[#E5DDD0] hover:border-[#800020]/40'
                          }`}
                        >
                          <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#FAF7F2] border border-[#E5DDD0] text-[#800020] mb-1">
                            {opt.zone}
                          </span>
                          <p className="font-semibold text-[#1A1614]">{opt.label}</p>
                          <p className="text-[10px] text-[#5E5852] mt-0.5">{opt.desc}</p>
                        </button>
                      );
                    })}
                  </div>

                  {draft.placement === 'category_page' && (
                    <div>
                      <label className="block font-medium mb-1">Target Category</label>
                      <select
                        value={draft.targetCategory || ''}
                        onChange={(e) => setDraft({ ...draft, targetCategory: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                      >
                        <option value="">All Categories</option>
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {editorStep === 5 && (
                <div className="space-y-3">
                  <h3 className="font-serif text-lg font-semibold text-[#1A1614]">
                    Step 5: Live Design &amp; Layout Controls
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium mb-1">Image Focal Position</label>
                      <select
                        value={draft.styleConfig?.imagePosition || 'center'}
                        onChange={(e) => updateStyle({ imagePosition: e.target.value as any })}
                        className="w-full px-2.5 py-2 rounded-xl border border-[#E5DDD0]"
                      >
                        <option value="center">Center</option>
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                        <option value="left">Left</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Text Alignment</label>
                      <select
                        value={draft.styleConfig?.textAlign || 'left'}
                        onChange={(e) => updateStyle({ textAlign: e.target.value as any })}
                        className="w-full px-2.5 py-2 rounded-xl border border-[#E5DDD0]"
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Vertical Alignment</label>
                      <select
                        value={draft.styleConfig?.contentVerticalAlign || 'center'}
                        onChange={(e) => updateStyle({ contentVerticalAlign: e.target.value as any })}
                        className="w-full px-2.5 py-2 rounded-xl border border-[#E5DDD0]"
                      >
                        <option value="top">Top</option>
                        <option value="center">Middle</option>
                        <option value="bottom">Bottom</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium mb-1">CTA Position</label>
                      <select
                        value={draft.styleConfig?.ctaPosition || 'below'}
                        onChange={(e) => updateStyle({ ctaPosition: e.target.value as any })}
                        className="w-full px-2.5 py-2 rounded-xl border border-[#E5DDD0]"
                      >
                        <option value="below">Below Text</option>
                        <option value="inline_right">Inline Right</option>
                        <option value="bottom_right">Bottom Right Corner</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Banner Height</label>
                      <select
                        value={draft.styleConfig?.bannerHeight || 'medium'}
                        onChange={(e) => updateStyle({ bannerHeight: e.target.value as any })}
                        className="w-full px-2.5 py-2 rounded-xl border border-[#E5DDD0]"
                      >
                        <option value="compact">Compact</option>
                        <option value="medium">Medium</option>
                        <option value="tall">Tall</option>
                        <option value="hero">Hero Full</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Heading Size</label>
                      <select
                        value={draft.styleConfig?.headingSize || 'lg'}
                        onChange={(e) => updateStyle({ headingSize: e.target.value as any })}
                        className="w-full px-2.5 py-2 rounded-xl border border-[#E5DDD0]"
                      >
                        <option value="sm">Small</option>
                        <option value="md">Medium</option>
                        <option value="lg">Large</option>
                        <option value="xl">Display XL</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Text Colour</label>
                      <input
                        type="color"
                        value={draft.styleConfig?.textColor || '#FFFFFF'}
                        onChange={(e) => updateStyle({ textColor: e.target.value })}
                        className="w-full h-9 rounded-xl border border-[#E5DDD0]"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Overlay Colour</label>
                      <input
                        type="color"
                        value={draft.styleConfig?.overlayColor || '#1A1614'}
                        onChange={(e) => updateStyle({ overlayColor: e.target.value })}
                        className="w-full h-9 rounded-xl border border-[#E5DDD0]"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block font-medium mb-1">
                        Overlay Opacity ({draft.styleConfig?.overlayOpacity ?? 60}%)
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={90}
                        value={draft.styleConfig?.overlayOpacity ?? 60}
                        onChange={(e) => updateStyle({ overlayOpacity: Number(e.target.value) })}
                        className="w-full accent-[#800020]"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Promo Badge Text</label>
                      <input
                        type="text"
                        value={draft.styleConfig?.badgeText || ''}
                        onChange={(e) => updateStyle({ badgeText: e.target.value })}
                        placeholder="e.g., FESTIVE EDIT"
                        className="w-full px-2.5 py-2 rounded-xl border border-[#E5DDD0]"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Discount Label</label>
                      <input
                        type="text"
                        value={draft.styleConfig?.discountLabel || ''}
                        onChange={(e) => updateStyle({ discountLabel: e.target.value })}
                        placeholder="e.g., FLAT 15% OFF"
                        className="w-full px-2.5 py-2 rounded-xl border border-[#E5DDD0]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {editorStep === 6 && (
                <div className="space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-[#1A1614]">
                    Step 6: Scheduling &amp; A/B Testing
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium mb-1">Start Date &amp; Time</label>
                      <input
                        type="datetime-local"
                        value={draft.startDate ? draft.startDate.slice(0, 16) : ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            startDate: e.target.value ? new Date(e.target.value).toISOString() : null
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-[#E5DDD0]"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Expiry Date &amp; Time</label>
                      <input
                        type="datetime-local"
                        value={draft.endDate ? draft.endDate.slice(0, 16) : ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            endDate: e.target.value ? new Date(e.target.value).toISOString() : null
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-[#E5DDD0]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Display Priority (1 = highest)</label>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={draft.priority ?? 10}
                      onChange={(e) => setDraft({ ...draft, priority: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                    />
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] space-y-3">
                    <p className="font-semibold text-[#800020]">Optional A/B Creative Test</p>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={draft.abGroupId || ''}
                        onChange={(e) => setDraft({ ...draft, abGroupId: e.target.value })}
                        placeholder="Group ID (e.g. diwali-hero)"
                        className="col-span-2 px-2.5 py-2 rounded-xl border border-[#E5DDD0] bg-white"
                      />
                      <select
                        value={draft.abVariantLabel || 'A'}
                        onChange={(e) => setDraft({ ...draft, abVariantLabel: e.target.value })}
                        className="px-2.5 py-2 rounded-xl border border-[#E5DDD0] bg-white"
                      >
                        <option value="A">Variant A</option>
                        <option value="B">Variant B</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] mb-1">
                        Variant A Traffic Split ({draft.abTrafficSplit ?? 50}% / {100 - (draft.abTrafficSplit ?? 50)}%)
                      </label>
                      <input
                        type="range"
                        min={10}
                        max={90}
                        value={draft.abTrafficSplit ?? 50}
                        onChange={(e) => setDraft({ ...draft, abTrafficSplit: Number(e.target.value) })}
                        className="w-full accent-[#800020]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step & Publish Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#E5DDD0]">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={editorStep <= 1}
                    onClick={() => setEditorStep((s) => Math.max(1, s - 1))}
                    className="px-3 py-2 rounded-xl border border-[#E5DDD0] disabled:opacity-40"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={editorStep >= 6}
                    onClick={() => setEditorStep((s) => Math.min(6, s + 1))}
                    className="px-3 py-2 rounded-xl border border-[#E5DDD0] disabled:opacity-40"
                  >
                    Next Step
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveBannerWithStatus('draft')}
                    className="px-3.5 py-2 rounded-xl border border-[#800020] text-[#800020] font-medium"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setConfirmPublishOpen(true)}
                    className="px-4 py-2 rounded-xl bg-[#800020] text-white font-medium"
                  >
                    Publish Banner
                  </button>
                </div>
              </div>
            </div>

            {/* Right Live Preview Studio Pane */}
            <div className="xl:col-span-7 bg-white p-5 sm:p-6 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4 sticky top-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#1A1614]">Live Banner Preview Studio</h3>
                  <p className="text-[11px] text-[#5E5852]">
                    Uses the exact storefront renderer across Desktop, Tablet, and Mobile.
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
                  {(
                    [
                      { id: 'desktop', icon: Monitor, label: 'Desktop' },
                      { id: 'tablet', icon: Tablet, label: 'Tablet' },
                      { id: 'mobile', icon: Smartphone, label: 'Mobile' }
                    ] as const
                  ).map((d) => {
                    const Icon = d.icon;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setPreviewDevice(d.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium ${
                          previewDevice === d.id ? 'bg-[#800020] text-white' : 'text-[#5E5852]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5DDD0] flex justify-center">
                <div
                  className={`w-full transition-all ${
                    previewDevice === 'mobile'
                      ? 'max-w-[375px]'
                      : previewDevice === 'tablet'
                        ? 'max-w-[768px]'
                        : 'max-w-full'
                  }`}
                >
                  <BannerCreativeRenderer banner={draft} viewportMode={previewDevice} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. SCHEDULE CALENDAR VIEW */}
      {studioTab === 'calendar' && (
        <BannerScheduleCalendar
          monthDate={calendarMonth}
          onChangeMonth={setCalendarMonth}
          banners={banners}
          onSelectBanner={openBannerInStudio}
        />
      )}

      {/* 4. BRANDING & DESIGN CONTROLS */}
      {studioTab === 'branding' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4 text-xs">
            <h3 className="font-serif text-lg font-semibold text-[#1A1614]">
              Centralised Brand &amp; Promotional Design Tokens
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-1">Primary Brand Colour</label>
                <input
                  type="color"
                  value={branding.primaryColor}
                  onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                  className="w-full h-10 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Secondary Accent Colour</label>
                <input
                  type="color"
                  value={branding.secondaryColor}
                  onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                  className="w-full h-10 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Heading Typography</label>
                <select
                  value={branding.headingFont}
                  onChange={(e) => setBranding({ ...branding, headingFont: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                >
                  <option value="Cormorant Garamond">Cormorant Garamond</option>
                  <option value="Playfair Display">Playfair Display</option>
                  <option value="Cinzel">Cinzel</option>
                  <option value="Georgia">Georgia</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Body Typography</label>
                <select
                  value={branding.bodyFont}
                  onChange={(e) => setBranding({ ...branding, bodyFont: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                >
                  <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                  <option value="Inter">Inter</option>
                  <option value="Lato">Lato</option>
                  <option value="System UI">System UI</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Button Style</label>
                <select
                  value={branding.buttonStyle}
                  onChange={(e) => setBranding({ ...branding, buttonStyle: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                >
                  <option value="pill">Pill</option>
                  <option value="solid">Rounded</option>
                  <option value="outline">Outline</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">CTA Background</label>
                <input
                  type="color"
                  value={branding.ctaBgColor}
                  onChange={(e) => setBranding({ ...branding, ctaBgColor: e.target.value })}
                  className="w-full h-10 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Promo Badge Colour</label>
                <input
                  type="color"
                  value={branding.promoBadgeBg}
                  onChange={(e) => setBranding({ ...branding, promoBadgeBg: e.target.value })}
                  className="w-full h-10 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Discount Label Colour</label>
                <input
                  type="color"
                  value={branding.discountLabelBg}
                  onChange={(e) => setBranding({ ...branding, discountLabelBg: e.target.value })}
                  className="w-full h-10 rounded-xl border border-[#E5DDD0]"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={saving || !onSaveSiteSettings}
              onClick={handleSaveBranding}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-medium"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Branding Controls'}
            </button>
          </div>

          {/* Live Brand Preview */}
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4">
            <h3 className="font-serif text-lg font-semibold text-[#1A1614]">Live Brand Preview</h3>
            <div
              className="p-6 rounded-2xl border border-[#E5DDD0] bg-[#FAF7F2] space-y-3"
              style={{ fontFamily: branding.bodyFont }}
            >
              <div className="flex gap-2">
                <span
                  className="px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider"
                  style={{ backgroundColor: branding.promoBadgeBg, color: branding.promoBadgeText }}
                >
                  FESTIVE COLLECTION
                </span>
                <span
                  className="px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider"
                  style={{ backgroundColor: branding.discountLabelBg, color: branding.discountLabelText }}
                >
                  SAVE 15%
                </span>
              </div>
              <h4
                className="text-2xl font-semibold"
                style={{ color: branding.primaryColor, fontFamily: branding.headingFont }}
              >
                Heirloom Brassware for Sacred Celebrations
              </h4>
              <p className="text-xs text-[#5E5852]">
                Preview how promotional badges, headings, and CTA buttons harmonize with your Sajavat palette without overriding core site styles.
              </p>
              <button
                type="button"
                style={{
                  backgroundColor: branding.buttonStyle === 'outline' ? 'transparent' : branding.ctaBgColor,
                  color: branding.buttonStyle === 'outline' ? branding.ctaBgColor : branding.ctaTextColor,
                  border: `1px solid ${branding.ctaBgColor}`
                }}
                className={`px-5 py-2.5 text-xs font-medium ${
                  branding.buttonStyle === 'pill' ? 'rounded-full' : 'rounded-xl'
                }`}
              >
                Explore Collection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. BANNER PERFORMANCE ANALYTICS */}
      {studioTab === 'performance' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-emerald-200 flex items-center gap-3">
              <Award className="w-8 h-8 text-emerald-600 shrink-0" />
              <div className="text-xs">
                <p className="uppercase tracking-wider text-[10px] font-semibold text-emerald-700">
                  Best-Performing Banner
                </p>
                <p className="font-serif text-base font-semibold text-[#1A1614]">
                  {bestBanner ? `${bestBanner.name} (${bestBanner.ctr}% CTR)` : 'No impressions recorded yet'}
                </p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-amber-200 flex items-center gap-3">
              <TrendingDown className="w-8 h-8 text-amber-600 shrink-0" />
              <div className="text-xs">
                <p className="uppercase tracking-wider text-[10px] font-semibold text-amber-700">
                  Lowest-Performing Banner
                </p>
                <p className="font-serif text-base font-semibold text-[#1A1614]">
                  {lowestBanner ? `${lowestBanner.name} (${lowestBanner.ctr}% CTR)` : 'Need >= 2 active banners with data'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E5DDD0] flex flex-wrap gap-3 text-xs">
            <select
              value={perfPlacement}
              onChange={(e) => setPerfPlacement(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E5DDD0]"
            >
              <option value="all">All Placements</option>
              {PLACEMENT_OPTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <select
              value={perfCampaignTag}
              onChange={(e) => setPerfCampaignTag(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E5DDD0]"
            >
              <option value="all">All Campaign Tags</option>
              {uniqueCampaignTags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              value={perfStatus}
              onChange={(e) => setPerfStatus(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E5DDD0]"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="disabled">Inactive</option>
              <option value="draft">Draft</option>
            </select>
            <input type="date" value={perfStart} onChange={(e) => setPerfStart(e.target.value)} className="px-3 py-2 rounded-xl border border-[#E5DDD0]" />
            <input type="date" value={perfEnd} onChange={(e) => setPerfEnd(e.target.value)} className="px-3 py-2 rounded-xl border border-[#E5DDD0]" />
          </div>

          <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-[#5E5852] uppercase text-[10px] border-b border-[#E5DDD0]">
                <tr>
                  <th className="px-4 py-3">Banner</th>
                  <th className="px-4 py-3">Placement</th>
                  <th className="px-4 py-3 text-right">Impressions</th>
                  <th className="px-4 py-3 text-right">Unique Reach</th>
                  <th className="px-4 py-3 text-right">Clicks</th>
                  <th className="px-4 py-3 text-right">CTR</th>
                  <th className="px-4 py-3 text-right">Conversions</th>
                  <th className="px-4 py-3 text-right">Conv. Rate</th>
                  <th className="px-4 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DDD0]">
                {performance.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-[#5E5852]">
                      No banner performance records match your filters.
                    </td>
                  </tr>
                ) : (
                  performance.map((row) => (
                    <tr key={row.campaignId}>
                      <td className="px-4 py-3 font-semibold text-[#1A1614]">{row.name}</td>
                      <td className="px-4 py-3 text-[#5E5852]">{row.campaignType}</td>
                      <td className="px-4 py-3 text-right font-mono">{row.impressions}</td>
                      <td className="px-4 py-3 text-right font-mono">{row.uniqueVisitors}</td>
                      <td className="px-4 py-3 text-right font-mono">{row.clicks}</td>
                      <td className="px-4 py-3 text-right font-mono">{row.ctr}%</td>
                      <td className="px-4 py-3 text-right font-mono">{row.conversions}</td>
                      <td className="px-4 py-3 text-right font-mono">{row.conversionRate}%</td>
                      <td className="px-4 py-3 text-right font-semibold text-[#800020]">
                        ₹{row.revenue.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VERSION HISTORY MODAL */}
      {historyBanner && (
        <div className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#E5DDD0] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5DDD0] pb-3">
              <h3 className="font-serif text-lg font-semibold">Version History — {historyBanner.internalName || historyBanner.title}</h3>
              <button type="button" onClick={() => setHistoryBanner(null)} className="p-1 rounded-lg hover:bg-[#FAF7F2]">
                <X className="w-4 h-4" />
              </button>
            </div>
            {(historyBanner.versionHistory || []).length === 0 ? (
              <p className="text-xs text-[#5E5852] py-6 text-center">No previous versions saved yet. Edit and save to create a version snapshot.</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {(historyBanner.versionHistory as BannerVersionSnapshot[]).map((v) => (
                  <div key={v.versionId} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#1A1614]">{v.title}</p>
                      <p className="text-[11px] text-[#5E5852]">{new Date(v.savedAt).toLocaleString()} · {v.status}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestoreVersion(historyBanner.id, v.versionId)}
                      className="px-3 py-1.5 rounded-lg bg-[#800020] text-white font-medium"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PUBLISH CONFIRMATION MODAL */}
      {confirmPublishOpen && (
        <div className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#E5DDD0] shadow-2xl p-6 space-y-4 text-xs">
            <h3 className="font-serif text-lg font-semibold text-[#1A1614]">Confirm Banner Publication</h3>
            <p className="text-[#5E5852]">
              Publish <strong>{draft.internalName || draft.title}</strong> to{' '}
              <strong>{draft.placement}</strong>?{' '}
              {draft.startDate && new Date(draft.startDate).getTime() > Date.now()
                ? 'It will automatically go live at its scheduled start time.'
                : 'It will appear immediately on the live Sajavat storefront.'}
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmPublishOpen(false)} className="px-4 py-2 rounded-xl border border-[#E5DDD0]">
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  saveBannerWithStatus(
                    draft.startDate && new Date(draft.startDate).getTime() > Date.now() ? 'scheduled' : 'active'
                  )
                }
                className="px-4 py-2 rounded-xl bg-[#800020] text-white font-medium"
              >
                Confirm &amp; Publish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#E5DDD0] shadow-2xl p-6 space-y-4 text-xs">
            <h3 className="font-serif text-lg font-semibold text-[#1A1614]">Delete Promotional Banner?</h3>
            <p className="text-[#5E5852]">
              This action permanently removes the banner from the workspace and live storefront.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmDeleteId(null)} className="px-4 py-2 rounded-xl border border-[#E5DDD0]">
                Cancel
              </button>
              <button type="button" onClick={handleDeleteConfirmed} className="px-4 py-2 rounded-xl bg-red-600 text-white font-medium">
                Delete Banner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Monthly Schedule Calendar View
const BannerScheduleCalendar: React.FC<{
  monthDate: Date;
  onChangeMonth: (next: Date) => void;
  banners: PromoBanner[];
  onSelectBanner: (b: PromoBanner) => void;
}> = ({ monthDate, onChangeMonth, banners, onSelectBanner }) => {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<number | null> = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ];

  const bannersForDay = (day: number) => {
    const dayStart = new Date(year, month, day, 0, 0, 0).getTime();
    const dayEnd = new Date(year, month, day, 23, 59, 59).getTime();
    return banners.filter((b) => {
      if (b.status === 'draft' || b.status === 'inactive') return false;
      const start = b.startDate ? new Date(b.startDate).getTime() : 0;
      const end = b.endDate ? new Date(b.endDate).getTime() : Infinity;
      return start <= dayEnd && end >= dayStart;
    });
  };

  return (
    <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-lg font-semibold text-[#1A1614]">
          {monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h3>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => onChangeMonth(new Date(year, month - 1, 1))}
            className="p-2 rounded-xl border border-[#E5DDD0] hover:bg-[#FAF7F2]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onChangeMonth(new Date(year, month + 1, 1))}
            className="p-2 rounded-xl border border-[#E5DDD0] hover:bg-[#FAF7F2]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center text-[10px] uppercase tracking-wider text-[#5E5852] font-semibold">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} className="min-h-[84px] rounded-xl bg-[#FAF7F2]/40" />;
          const dayBanners = bannersForDay(day);
          return (
            <div key={day} className="min-h-[84px] p-1.5 rounded-xl border border-[#E5DDD0] bg-white space-y-1">
              <span className="text-[11px] font-mono font-semibold text-[#5E5852]">{day}</span>
              {dayBanners.slice(0, 2).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSelectBanner(b)}
                  className="w-full text-left px-1.5 py-0.5 rounded text-[10px] truncate bg-[#800020]/10 text-[#800020] hover:bg-[#800020] hover:text-white transition-colors"
                >
                  {b.internalName || b.title}
                </button>
              ))}
              {dayBanners.length > 2 && (
                <span className="block text-[9px] text-[#5E5852]">+{dayBanners.length - 2} more</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
