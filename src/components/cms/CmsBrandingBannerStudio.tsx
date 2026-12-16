import React, { useState, useEffect, useMemo } from 'react';
import {
  Upload,
  Star,
  GripVertical,
  Eye,
  Trash2,
  Monitor,
  Smartphone,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RotateCcw,
  Save,
  Send,
  X,
  Image as ImageIcon
} from 'lucide-react';
import { HeroSlide, SiteSettings } from '../../types';
import { ImageUploadField, validateAndUploadImage } from './ImageUploadField';

interface CmsBrandingBannerStudioProps {
  authToken: string;
  siteSettings?: SiteSettings;
  currentUserName?: string;
  onSaveSiteSettings?: (next: SiteSettings) => Promise<void> | void;
}

export interface BannerPositionItem {
  position: 1 | 2 | 3 | 4;
  id: string;
  name: string;
  imageUrl: string;
  mobileImageUrl?: string;
  filename: string;
  dimensions: string;
  altText: string;
  destinationUrl: string;
  visible: boolean;
  status: 'draft' | 'scheduled' | 'published' | 'inactive';
  startDate?: string;
  endDate?: string;
  slideMeta?: Partial<HeroSlide>;
}

function filenameFromUrl(url: string): string {
  if (!url) return 'Empty slot';
  try {
    const clean = url.split('?')[0];
    return clean.split('/').pop() || 'banner-image';
  } catch {
    return 'banner-image';
  }
}

function buildPositionsFromSettings(settings?: SiteSettings): BannerPositionItem[] {
  const existingSlides = settings?.heroSlides || [];
  const defaultUrls = [
    settings?.heroImage && !settings.heroImage.includes('googleusercontent.com')
      ? settings.heroImage
      : '/uploads/products/mayura-brass-urli-lifestyle.jpg',
    '/uploads/products/morpankh-botanical-candle-teal-lifestyle.jpg',
    '/uploads/products/indigo-ceramic-serving-bowls-lifestyle.jpg',
    ''
  ];

  return ([1, 2, 3, 4] as const).map((pos, idx) => {
    const slide = existingSlides[idx];
    const url = slide?.mediaUrl || defaultUrls[idx] || '';
    return {
      position: pos,
      id: slide?.id || `banner-pos-${pos}`,
      name: slide?.heading || `Banner Position ${pos}`,
      imageUrl: url,
      mobileImageUrl: (slide as any)?.mobileImageUrl || '',
      filename: filenameFromUrl(url),
      dimensions: (slide as any)?.dimensions || (url ? 'Website Banner' : '—'),
      altText: (slide as any)?.altText || slide?.heading || `Sajavat Banner ${pos}`,
      destinationUrl: (slide as any)?.destinationUrl || '/shop',
      visible: (slide as any)?.visible !== false && Boolean(url),
      status: url ? 'published' : 'draft',
      startDate: (slide as any)?.startDate || '',
      endDate: (slide as any)?.endDate || '',
      slideMeta: slide
    };
  });
}

export const CmsBrandingBannerStudio: React.FC<CmsBrandingBannerStudioProps> = ({
  authToken,
  siteSettings,
  currentUserName = 'Admin',
  onSaveSiteSettings
}) => {
  const DRAFT_STORAGE_KEY = 'sajavat_banner_draft_v1';

  const [publishedPositions, setPublishedPositions] = useState<BannerPositionItem[]>(() =>
    buildPositionsFromSettings(siteSettings)
  );
  const [positions, setPositions] = useState<BannerPositionItem[]>(() => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (Array.isArray(parsed) && parsed.length === 4) return parsed;
      }
    } catch {}
    return buildPositionsFromSettings(siteSettings);
  });

  const [lastUpdated, setLastUpdated] = useState<string | null>(() => {
    try {
      return localStorage.getItem('sajavat_banner_last_updated');
    } catch {
      return null;
    }
  });
  const [lastModifiedBy, setLastModifiedBy] = useState<string>(() => {
    try {
      return localStorage.getItem('sajavat_banner_last_by') || currentUserName;
    } catch {
      return currentUserName;
    }
  });

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Preview & Modals
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [confirmDeletePos, setConfirmDeletePos] = useState<number | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  useEffect(() => {
    const nextPub = buildPositionsFromSettings(siteSettings);
    setPublishedPositions(nextPub);
  }, [siteSettings]);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(positions) !== JSON.stringify(publishedPositions),
    [positions, publishedPositions]
  );

  // Warn before leaving page with unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [hasUnsavedChanges]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const reindex = (list: BannerPositionItem[]): BannerPositionItem[] =>
    list.map((item, idx) => ({ ...item, position: (idx + 1) as 1 | 2 | 3 | 4 }));

  // 1. Multiple Image Upload (drag & drop or button)
  const handleMultipleUpload = async (fileList: FileList) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploading(true);
    const updated = [...positions];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadProgress(`Uploading ${i + 1} of ${files.length}: ${file.name}`);

        // Prevent accidental duplicate upload by filename if already placed
        if (updated.some((p) => p.imageUrl && p.filename === file.name)) {
          showNotice('error', `Skipped duplicate image "${file.name}".`);
          continue;
        }

        const res = await validateAndUploadImage(file, authToken);
        const emptyIdx = updated.findIndex((p) => !p.imageUrl);
        const targetIdx = emptyIdx !== -1 ? emptyIdx : Math.min(i, 3);

        updated[targetIdx] = {
          ...updated[targetIdx],
          imageUrl: res.url,
          filename: res.filename,
          dimensions: `${res.width} × ${res.height} px`,
          visible: true,
          status: 'draft'
        };
      }

      setPositions(reindex(updated));
      showNotice('success', 'Images uploaded! Click "Save Changes" or "Publish" when ready.');
    } catch (err: any) {
      showNotice('error', err?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  const handleReplaceSingle = async (idx: number, file: File) => {
    setUploading(true);
    setUploadProgress(`Replacing Position ${idx + 1}...`);
    try {
      const res = await validateAndUploadImage(file, authToken);
      const updated = [...positions];
      updated[idx] = {
        ...updated[idx],
        imageUrl: res.url,
        filename: res.filename,
        dimensions: `${res.width} × ${res.height} px`,
        visible: true,
        status: 'draft'
      };
      setPositions(reindex(updated));
      showNotice('success', `Position ${idx + 1} image replaced.`);
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to replace image.');
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  // Mark any image as Primary (automatically moves to Position 1)
  const handleSetPrimary = (idx: number) => {
    if (idx === 0 || !positions[idx]?.imageUrl) return;
    const next = [...positions];
    const [chosen] = next.splice(idx, 1);
    next.unshift(chosen);
    setPositions(reindex(next));
    showNotice('success', `"${chosen.filename}" set as Primary Banner (Position 1).`);
  };

  // Drag & drop reorder
  const handleDropPosition = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const next = [...positions];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(targetIdx, 0, moved);
    setDragIdx(null);
    setPositions(reindex(next));
  };

  const handleRemovePosition = (idx: number) => {
    const target = positions[idx];
    if (target.status === 'published' && target.imageUrl) {
      setConfirmDeletePos(idx);
      return;
    }
    clearPosition(idx);
  };

  const clearPosition = (idx: number) => {
    const next = [...positions];
    next[idx] = {
      ...next[idx],
      imageUrl: '',
      mobileImageUrl: '',
      filename: 'Empty slot',
      dimensions: '—',
      visible: false,
      status: 'draft'
    };
    setPositions(reindex(next));
    setConfirmDeletePos(null);
  };

  // Save Draft (without publishing)
  const handleSaveChanges = () => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(positions));
      const nowStr = new Date().toLocaleString();
      localStorage.setItem('sajavat_banner_last_updated', nowStr);
      localStorage.setItem('sajavat_banner_last_by', currentUserName);
      setLastUpdated(nowStr);
      setLastModifiedBy(currentUserName);
      showNotice('success', 'Draft banner configuration saved locally.');
    } catch {
      showNotice('error', 'Unable to save draft configuration.');
    }
  };

  // Discard unpublished modifications
  const handleDiscardChanges = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    setPositions(publishedPositions);
    showNotice('success', 'Unpublished changes discarded.');
  };

  // Publish to Live Website
  const handleConfirmPublish = async () => {
    if (!siteSettings || !onSaveSiteSettings) return;
    setConfirmPublishOpen(false);
    setPublishing(true);

    try {
      const existingSlides = siteSettings.heroSlides || [];
      const activePositions = positions.filter((p) => p.imageUrl && p.visible);
      const primaryBanner = activePositions[0] || positions[0];

      const nextSlides: HeroSlide[] = activePositions.map((p, idx) => {
        const base = p.slideMeta || existingSlides[idx] || {};
        return {
          id: p.id || `slide-${idx + 1}`,
          mediaType: 'image',
          mediaUrl: p.imageUrl,
          eyebrow: base.eyebrow || (idx === 0 ? 'Home Décor & Lifestyle' : 'Curated Atelier'),
          heading: p.name || base.heading || 'Sajavat Heritage Collection',
          italicWord: base.italicWord || 'Handcrafted in Brass.',
          subtitle: base.subtitle || 'Thoughtfully crafted décor for sacred and everyday spaces.',
          primaryBtnText: base.primaryBtnText || 'Explore Collection',
          primaryCategory: base.primaryCategory || 'all',
          secondaryBtnText: base.secondaryBtnText || 'Our Story',
          secondaryCategory: base.secondaryCategory || 'our-story',
          ...(p.mobileImageUrl ? { mobileImageUrl: p.mobileImageUrl } : {}),
          ...(p.altText ? { altText: p.altText } : {}),
          ...(p.destinationUrl ? { destinationUrl: p.destinationUrl } : {}),
          ...(p.startDate ? { startDate: p.startDate } : {}),
          ...(p.endDate ? { endDate: p.endDate } : {}),
          dimensions: p.dimensions,
          visible: p.visible
        } as HeroSlide;
      });

      const nextSettings: SiteSettings = {
        ...siteSettings,
        heroImage: primaryBanner?.imageUrl || siteSettings.heroImage,
        heroSlides: nextSlides
      };

      await onSaveSiteSettings(nextSettings);
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      const nowStr = new Date().toLocaleString();
      localStorage.setItem('sajavat_banner_last_updated', nowStr);
      localStorage.setItem('sajavat_banner_last_by', currentUserName);
      setLastUpdated(nowStr);
      setLastModifiedBy(currentUserName);
      setPositions((prev) => prev.map((p) => (p.imageUrl ? { ...p, status: 'published' } : p)));
      showNotice('success', 'Banners published! Primary banner is now live first on the website.');
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to publish banners.');
    } finally {
      setPublishing(false);
    }
  };

  const [logoHeight, setLogoHeight] = useState<number>(() =>
    Math.max(28, Math.min(110, Number(siteSettings?.logoHeightPx || 56)))
  );
  const [savingLogoSize, setSavingLogoSize] = useState(false);

  useEffect(() => {
    if (siteSettings?.logoHeightPx) {
      setLogoHeight(Math.max(28, Math.min(110, Number(siteSettings.logoHeightPx))));
    }
  }, [siteSettings?.logoHeightPx]);

  const handleLogoChange = async (url: string) => {
    if (!siteSettings || !onSaveSiteSettings) return;
    try {
      await onSaveSiteSettings({
        ...siteSettings,
        logoUrl: url || '/logo.png',
        logoHeightPx: logoHeight
      });
      showNotice('success', url ? 'Website logo updated live!' : 'Reset to default Sajavat logo.');
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to update logo.');
    }
  };

  const handleSaveLogoSize = async (nextHeight = logoHeight) => {
    if (!siteSettings || !onSaveSiteSettings) return;
    setSavingLogoSize(true);
    try {
      await onSaveSiteSettings({
        ...siteSettings,
        logoHeightPx: nextHeight
      });
      showNotice('success', `Logo height set to ${nextHeight}px on the live website!`);
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to save logo size.');
    } finally {
      setSavingLogoSize(false);
    }
  };

  const activePreviewList = positions.filter((p) => p.imageUrl && p.visible);
  const primaryPreview = activePreviewList[0] || positions[0];

  return (
    <div className="space-y-6">
      {/* Header + 1 Prominent Upload Button */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files) handleMultipleUpload(e.dataTransfer.files);
        }}
        className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E5DDD0] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#800020] font-semibold">
            Website Banner Manager
          </p>
          <h2 className="text-2xl font-serif font-semibold text-[#1A1614] mt-0.5">
            Four-Position Banner Control
          </h2>
          <p className="text-xs text-[#5E5852] mt-1">
            Upload multiple images, drag to reorder positions 1–4, choose the Primary Banner, preview, and publish.
          </p>
          {lastUpdated && (
            <p className="text-[11px] text-[#5E5852] mt-1.5">
              Last updated: <strong className="text-[#1A1614]">{lastUpdated}</strong> by{' '}
              <strong className="text-[#800020]">{lastModifiedBy}</strong>
            </p>
          )}
        </div>

        <label className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-semibold shadow-sm cursor-pointer shrink-0">
          <Upload className="w-4 h-4" />
          <span>{uploading ? uploadProgress || 'Uploading...' : 'Upload Images'}</span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={(e) => {
              if (e.target.files) handleMultipleUpload(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
        </label>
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

      {/* Website Logo Upload, Size Adjuster & Live Header Preview */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 space-y-4">
            <ImageUploadField
              label="Website Logo"
              value={siteSettings?.logoUrl || '/logo.png'}
              authToken={authToken}
              helperText="Displayed in the site header. Recommended: PNG or WebP with transparent background."
              onChange={handleLogoChange}
            />

            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1A1614]">Logo Size (Height)</span>
                <span className="font-mono font-bold text-[#800020]">{logoHeight} px</span>
              </div>
              <input
                type="range"
                min={28}
                max={110}
                value={logoHeight}
                onChange={(e) => setLogoHeight(Number(e.target.value))}
                className="w-full accent-[#800020] cursor-pointer"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  {[
                    { label: 'Compact', px: 40 },
                    { label: 'Default', px: 56 },
                    { label: 'Large', px: 76 },
                    { label: 'XL', px: 96 }
                  ].map((preset) => (
                    <button
                      key={preset.px}
                      type="button"
                      onClick={() => setLogoHeight(preset.px)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${
                        logoHeight === preset.px
                          ? 'bg-[#800020] text-white border-[#800020]'
                          : 'bg-white text-[#5E5852] border-[#E5DDD0] hover:border-[#800020]'
                      }`}
                    >
                      {preset.label} ({preset.px}px)
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={savingLogoSize}
                  onClick={() => handleSaveLogoSize(logoHeight)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#800020] hover:bg-[#66001A] text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingLogoSize ? 'Saving...' : 'Apply Size'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Header Logo Preview */}
          <div className="lg:col-span-6 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#1A1614]">Live Header Preview</span>
              <span className="text-[11px] text-[#5E5852]">Actual header proportion ({logoHeight}px)</span>
            </div>
            <div className="rounded-xl border border-[#E5DDD0] overflow-hidden bg-[#FFF9F2] shadow-xs">
              <div className="h-5 bg-[#6E1B2A] flex items-center justify-center text-[9px] tracking-widest uppercase text-white/90">
                Complimentary Insured Shipping Over ₹2,999
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4 bg-[#FAF8F5]">
                <img
                  src={siteSettings?.logoUrl || '/logo.png'}
                  alt="Header Logo Preview"
                  style={{ height: `${logoHeight}px` }}
                  className="object-contain w-auto max-w-[260px] transition-all"
                />
                <div className="hidden sm:flex items-center gap-4 text-[10px] uppercase tracking-widest text-[#1F1D1B]/70 font-medium">
                  <span>Home</span>
                  <span>Shop</span>
                  <span>Journal</span>
                  <span>Contact</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split: 4 Banner Positions (Left) + Compact Website Preview (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* 4 Banner Positions */}
        <div className="xl:col-span-7 space-y-3">
          {positions.map((item, idx) => {
            const isPrimary = idx === 0;
            return (
              <div
                key={`${item.id}-${idx}`}
                draggable={Boolean(item.imageUrl)}
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropPosition(idx)}
                className={`bg-white p-3.5 sm:p-4 rounded-2xl border transition-all flex items-center gap-3 sm:gap-4 ${
                  isPrimary
                    ? 'border-[#800020] ring-1 ring-[#800020]/25 shadow-sm'
                    : 'border-[#E5DDD0] hover:border-[#800020]/40'
                }`}
              >
                <div className="flex items-center gap-1.5 shrink-0">
                  <GripVertical className="w-4 h-4 text-[#5E5852] cursor-grab" />
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      isPrimary ? 'bg-[#800020] text-white' : 'bg-[#FAF7F2] text-[#1A1614] border border-[#E5DDD0]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                </div>

                {/* Small Thumbnail */}
                {item.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => setLightboxImage(item.imageUrl)}
                    title="Click for larger preview"
                    className="relative group w-20 h-14 rounded-xl overflow-hidden border border-[#E5DDD0] bg-[#FAF7F2] shrink-0 cursor-pointer"
                  >
                    <img src={item.imageUrl} alt={item.altText || item.filename} className="w-full h-full object-cover" />
                    <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Eye className="w-4 h-4 text-white" />
                    </span>
                  </button>
                ) : (
                  <div className="w-20 h-14 rounded-xl border border-dashed border-[#D8D1C7] bg-[#FAF7F2] flex items-center justify-center text-[#5E5852] shrink-0">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                )}

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                        isPrimary
                          ? 'bg-[#800020]/10 text-[#800020] border border-[#800020]/20'
                          : 'bg-[#FAF7F2] text-[#5E5852] border border-[#E5DDD0]'
                      }`}
                    >
                      {isPrimary ? 'Primary Banner' : 'Secondary'}
                    </span>
                    <span className="text-[11px] font-medium text-[#1A1614] truncate">{item.filename}</span>
                  </div>
                  <p className="text-[11px] text-[#5E5852] mt-0.5">
                    Dimensions: {item.dimensions} · {item.visible ? 'Visible' : 'Hidden'}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {!isPrimary && item.imageUrl && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(idx)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#800020] hover:text-white text-[#800020] text-[11px] font-semibold transition-colors cursor-pointer"
                      title="Set as Primary Banner (moves to Position 1)"
                    >
                      <Star className="w-3 h-3 fill-[#D4AF37] text-[#D4AF37]" />
                      <span className="hidden sm:inline">Primary</span>
                    </button>
                  )}

                  <label
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#E5DDD0] hover:border-[#800020] text-[11px] font-medium text-[#1A1614] cursor-pointer"
                    title="Upload or Replace"
                  >
                    <Upload className="w-3 h-3" />
                    <span className="hidden sm:inline">{item.imageUrl ? 'Replace' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleReplaceSingle(idx, f);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>

                  {item.imageUrl && (
                    <button
                      type="button"
                      onClick={() => handleRemovePosition(idx)}
                      className="p-1.5 rounded-xl hover:bg-red-50 text-red-600 cursor-pointer"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Compact Website Preview */}
        <div className="xl:col-span-5 bg-white p-5 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-base font-semibold text-[#1A1614]">Compact Website Preview</h3>
              <p className="text-[11px] text-[#5E5852]">Primary image appears first on the storefront.</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`p-1.5 rounded-lg border text-xs ${
                  previewDevice === 'desktop' ? 'bg-[#800020] text-white border-[#800020]' : 'border-[#E5DDD0]'
                }`}
                title="Desktop preview"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`p-1.5 rounded-lg border text-xs ${
                  previewDevice === 'mobile' ? 'bg-[#800020] text-white border-[#800020]' : 'border-[#E5DDD0]'
                }`}
                title="Mobile preview"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] text-[11px] font-medium text-[#800020] hover:bg-[#FAF7F2]"
              >
                <span>View on Website</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Primary Banner Preview */}
          <div className={`mx-auto transition-all ${previewDevice === 'mobile' ? 'max-w-[260px]' : 'w-full'}`}>
            <div className="relative h-44 rounded-xl overflow-hidden border border-[#E5DDD0] bg-[#FAF7F2]">
              {primaryPreview?.imageUrl ? (
                <img
                  src={
                    previewDevice === 'mobile' && primaryPreview.mobileImageUrl
                      ? primaryPreview.mobileImageUrl
                      : primaryPreview.imageUrl
                  }
                  alt={primaryPreview.altText}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-[#5E5852]">
                  No primary image selected
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent flex flex-col justify-end p-4 text-white">
                <span className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-semibold">
                  Position 1 · Primary
                </span>
                <p className="font-serif text-base font-semibold leading-tight">{primaryPreview?.name}</p>
              </div>
            </div>
          </div>

          {/* 4 Thumbnail Strip */}
          <div className="grid grid-cols-4 gap-2">
            {positions.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => p.imageUrl && setLightboxImage(p.imageUrl)}
                className={`relative h-14 rounded-lg overflow-hidden border ${
                  idx === 0 ? 'border-[#800020] ring-1 ring-[#800020]' : 'border-[#E5DDD0]'
                } bg-[#FAF7F2]`}
              >
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={`Pos ${idx + 1}`} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[10px] text-[#5E5852]">Empty</span>
                )}
                <span className="absolute top-1 left-1 px-1 rounded text-[9px] font-bold bg-black/70 text-white">
                  {idx + 1}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Collapsed Optional Advanced Settings */}
      <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setAdvancedOpen((o) => !o)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-semibold text-[#1A1614] hover:bg-[#FAF7F2] cursor-pointer"
        >
          <span>Advanced Settings (Optional: Names, Alt Text, Destination URLs, Schedule &amp; Mobile Images)</span>
          {advancedOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {advancedOpen && (
          <div className="p-5 border-t border-[#E5DDD0] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {positions.map((p, idx) => (
              <div key={p.id} className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#800020]">Position {idx + 1} Settings</span>
                  <label className="flex items-center gap-1.5 text-[11px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={p.visible}
                      onChange={(e) => {
                        const next = [...positions];
                        next[idx] = { ...p, visible: e.target.checked };
                        setPositions(next);
                      }}
                      className="accent-[#800020]"
                    />
                    Visible
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={p.name}
                    onChange={(e) => {
                      const next = [...positions];
                      next[idx] = { ...p, name: e.target.value };
                      setPositions(next);
                    }}
                    placeholder="Banner Name"
                    className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white"
                  />
                  <input
                    type="text"
                    value={p.altText}
                    onChange={(e) => {
                      const next = [...positions];
                      next[idx] = { ...p, altText: e.target.value };
                      setPositions(next);
                    }}
                    placeholder="Alt Text (SEO)"
                    className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white"
                  />
                  <input
                    type="text"
                    value={p.destinationUrl}
                    onChange={(e) => {
                      const next = [...positions];
                      next[idx] = { ...p, destinationUrl: e.target.value };
                      setPositions(next);
                    }}
                    placeholder="Destination URL (/shop)"
                    className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white"
                  />
                  <select
                    value={p.status}
                    onChange={(e) => {
                      const next = [...positions];
                      next[idx] = { ...p, status: e.target.value as any };
                      setPositions(next);
                    }}
                    className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  <input
                    type="date"
                    value={p.startDate || ''}
                    onChange={(e) => {
                      const next = [...positions];
                      next[idx] = { ...p, startDate: e.target.value };
                      setPositions(next);
                    }}
                    className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white"
                  />
                  <input
                    type="date"
                    value={p.endDate || ''}
                    onChange={(e) => {
                      const next = [...positions];
                      next[idx] = { ...p, endDate: e.target.value };
                      setPositions(next);
                    }}
                    className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white"
                  />
                </div>

                <ImageUploadField
                  label="Mobile-Specific Image (Optional)"
                  value={p.mobileImageUrl || ''}
                  authToken={authToken}
                  onChange={(url) => {
                    const next = [...positions];
                    next[idx] = { ...p, mobileImageUrl: url };
                    setPositions(next);
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Three Simple Publishing Controls */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DDD0] shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#5E5852]">
          {hasUnsavedChanges ? (
            <span className="text-amber-700 font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              You have unpublished banner changes.
            </span>
          ) : (
            <span className="text-emerald-700 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              All banner changes are synced.
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!hasUnsavedChanges}
            onClick={handleDiscardChanges}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E5DDD0] text-xs font-medium text-[#5E5852] hover:text-[#1A1614] disabled:opacity-40 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Discard Changes
          </button>
          <button
            type="button"
            onClick={handleSaveChanges}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#800020] text-[#800020] text-xs font-semibold hover:bg-[#800020]/5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save Changes
          </button>
          <button
            type="button"
            disabled={publishing}
            onClick={() => setConfirmPublishOpen(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            {publishing ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </div>

      {/* Lightbox Preview Modal */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-[140] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="relative max-w-4xl max-h-[85vh] bg-white rounded-2xl p-2 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-stone-900 shadow flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <img src={lightboxImage} alt="Banner Preview" className="max-h-[80vh] rounded-xl object-contain" />
          </div>
        </div>
      )}

      {/* Publish Confirmation Modal */}
      {confirmPublishOpen && (
        <div className="fixed inset-0 z-[140] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#E5DDD0] shadow-2xl p-6 space-y-4 text-xs">
            <h3 className="font-serif text-lg font-semibold text-[#1A1614]">Publish Banner Configuration?</h3>
            <p className="text-[#5E5852]">
              This will immediately update the 4 banner positions on the live Sajavat website, with{' '}
              <strong>{primaryPreview?.filename || 'Position 1'}</strong> displayed first as the Primary Banner.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmPublishOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E5DDD0]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPublish}
                className="px-5 py-2 rounded-xl bg-[#800020] text-white font-semibold"
              >
                Confirm &amp; Publish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Published Image Delete Warning Modal */}
      {confirmDeletePos !== null && (
        <div className="fixed inset-0 z-[140] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#E5DDD0] shadow-2xl p-6 space-y-4 text-xs">
            <h3 className="font-serif text-lg font-semibold text-red-700">Remove Published Banner Image?</h3>
            <p className="text-[#5E5852]">
              Position {confirmDeletePos + 1} is currently published on the website. Removing it will leave this slot empty when you next publish.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeletePos(null)}
                className="px-4 py-2 rounded-xl border border-[#E5DDD0]"
              >
                Keep Image
              </button>
              <button
                type="button"
                onClick={() => clearPosition(confirmDeletePos)}
                className="px-4 py-2 rounded-xl bg-red-600 text-white font-semibold"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
