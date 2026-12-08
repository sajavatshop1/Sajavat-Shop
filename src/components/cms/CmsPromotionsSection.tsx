import React, { useState, useEffect, useCallback } from 'react';
import {
  Megaphone,
  Image as ImageIcon,
  Layers,
  Target,
  BarChart3,
  Plus,
  Edit3,
  Trash2,
  Eye,
  Monitor,
  Smartphone,
  Upload,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  X,
  Sparkles,
  Calendar
} from 'lucide-react';
import {
  BannerPlacement,
  PopupCampaignType,
  PopupFrequencyMode,
  Product,
  PromoBanner,
  PromoCampaignPerformance,
  PromoPopup
} from '../../types';

interface CmsPromotionsSectionProps {
  authToken: string;
  products: Product[];
}

type PromoSubTab = 'overview' | 'banners' | 'popups' | 'targeting' | 'performance';

const PLACEMENT_LABELS: Record<BannerPlacement, string> = {
  homepage_hero: 'Homepage Hero Banner',
  homepage_secondary: 'Homepage Secondary Banner',
  category_page: 'Category Page Banner',
  product_page: 'Product Page Banner',
  collection_page: 'Collection Page Banner',
  special_offer: 'Special Offer Section',
  promotional_section: 'Promotional Section',
  custom: 'Custom Placement'
};

const POPUP_TYPE_LABELS: Record<PopupCampaignType, string> = {
  welcome: 'First-Time Visitor Welcome Offer',
  exit_intent: 'Exit-Intent Discount Popup',
  cart_abandonment: 'Cart Abandonment Offer',
  inactivity: 'Inactivity-Based Promotional Popup',
  returning_visitor: 'Returning Visitor Discount',
  festive: 'Special Festive & Seasonal Offer',
  free_shipping: 'Free Shipping Promotion',
  limited_time: 'Limited-Time Discount Campaign'
};

const CATEGORIES = [
  'diyas-candle-holders',
  'candles-fragrance',
  'festive-decorations',
  'home-accents',
  'table-decor',
  'gifts-hampers'
];

export const CmsPromotionsSection: React.FC<CmsPromotionsSectionProps> = ({ authToken, products }) => {
  const [subTab, setSubTab] = useState<PromoSubTab>('overview');
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [popups, setPopups] = useState<PromoPopup[]>([]);
  const [performance, setPerformance] = useState<PromoCampaignPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Performance Filters
  const [perfTypeFilter, setPerfTypeFilter] = useState<'all' | 'banner' | 'popup'>('all');
  const [perfStatusFilter, setPerfStatusFilter] = useState<'all' | 'active' | 'scheduled' | 'disabled' | 'expired'>('all');
  const [perfStartDate, setPerfStartDate] = useState('');
  const [perfEndDate, setPerfEndDate] = useState('');

  // Banner Editor Modal & Preview
  const [editingBanner, setEditingBanner] = useState<Partial<PromoBanner> | null>(null);
  const [previewBanner, setPreviewBanner] = useState<Partial<PromoBanner> | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  // Popup Editor Modal
  const [editingPopup, setEditingPopup] = useState<Partial<PromoPopup> | null>(null);
  const [selectedTargetingPopupId, setSelectedTargetingPopupId] = useState<string>('');

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        type: perfTypeFilter,
        status: perfStatusFilter
      });
      if (perfStartDate) params.set('startDate', perfStartDate);
      if (perfEndDate) params.set('endDate', perfEndDate);

      const headers = { Authorization: `Bearer ${authToken}` };
      const [bRes, pRes, perfRes] = await Promise.all([
        fetch('/api/cms/promotions/banners', { headers }),
        fetch('/api/cms/promotions/popups', { headers }),
        fetch(`/api/cms/promotions/performance?${params.toString()}`, { headers })
      ]);

      const [bData, pData, perfData] = await Promise.all([bRes.json(), pRes.json(), perfRes.json()]);
      if (bRes.ok) setBanners(bData.banners || []);
      if (pRes.ok) {
        const list = pData.popups || [];
        setPopups(list);
        if (!selectedTargetingPopupId && list.length > 0) {
          setSelectedTargetingPopupId(list[0].id);
        }
      }
      if (perfRes.ok) setPerformance(perfData.campaigns || []);
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to load promotions.');
    } finally {
      setLoading(false);
    }
  }, [authToken, perfTypeFilter, perfStatusFilter, perfStartDate, perfEndDate, selectedTargetingPopupId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleImageUpload = async (file: File, onUrl: (url: string) => void, fieldKey: string) => {
    setUploadingField(fieldKey);
    try {
      const reader = new FileReader();
      const base64: string = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/cms/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
          filename: file.name,
          contentBase64: base64,
          mimeType: file.type
        })
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Upload failed.');
      }
      onUrl(data.url);
      showNotice('success', 'Image uploaded successfully.');
    } catch (err: any) {
      showNotice('error', err?.message || 'Unable to upload image.');
    } finally {
      setUploadingField(null);
    }
  };

  // Banner CRUD
  const saveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner?.title?.trim()) {
      showNotice('error', 'Banner title is required.');
      return;
    }
    setSaving(true);
    try {
      const isNew = !editingBanner.id;
      const url = isNew ? '/api/cms/promotions/banners' : `/api/cms/promotions/banners/${editingBanner.id}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify(editingBanner)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save banner.');
      showNotice('success', isNew ? 'Banner created.' : 'Banner updated.');
      setEditingBanner(null);
      await loadAll();
    } catch (err: any) {
      showNotice('error', err?.message || 'Error saving banner.');
    } finally {
      setSaving(false);
    }
  };

  const toggleBannerActive = async (banner: PromoBanner) => {
    try {
      const res = await fetch(`/api/cms/promotions/banners/${banner.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ isActive: !banner.isActive })
      });
      if (!res.ok) throw new Error('Failed to update banner status.');
      await loadAll();
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to update banner.');
    }
  };

  const deleteBanner = async (id: string) => {
    if (!confirm('Delete this promotional banner?')) return;
    try {
      const res = await fetch(`/api/cms/promotions/banners/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Failed to delete banner.');
      showNotice('success', 'Banner deleted.');
      await loadAll();
    } catch (err: any) {
      showNotice('error', err?.message || 'Delete failed.');
    }
  };

  // Popup CRUD
  const savePopup = async (popupToSave: Partial<PromoPopup>) => {
    if (!popupToSave.heading?.trim()) {
      showNotice('error', 'Popup heading is required.');
      return;
    }
    setSaving(true);
    try {
      const isNew = !popupToSave.id;
      const url = isNew ? '/api/cms/promotions/popups' : `/api/cms/promotions/popups/${popupToSave.id}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify(popupToSave)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save popup.');
      showNotice('success', isNew ? 'Popup campaign created.' : 'Popup campaign updated.');
      setEditingPopup(null);
      await loadAll();
    } catch (err: any) {
      showNotice('error', err?.message || 'Error saving popup.');
    } finally {
      setSaving(false);
    }
  };

  const togglePopupActive = async (popup: PromoPopup) => {
    try {
      const res = await fetch(`/api/cms/promotions/popups/${popup.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ isActive: !popup.isActive })
      });
      if (!res.ok) throw new Error('Failed to toggle popup.');
      await loadAll();
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to update popup.');
    }
  };

  const deletePopup = async (id: string) => {
    if (!confirm('Delete this popup campaign?')) return;
    try {
      const res = await fetch(`/api/cms/promotions/popups/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Failed to delete popup.');
      showNotice('success', 'Popup deleted.');
      await loadAll();
    } catch (err: any) {
      showNotice('error', err?.message || 'Delete failed.');
    }
  };

  const totalImpressions = performance.reduce((s, c) => s + c.impressions, 0);
  const totalClicks = performance.reduce((s, c) => s + c.clicks, 0);
  const totalConversions = performance.reduce((s, c) => s + c.conversions, 0);
  const totalRevenue = performance.reduce((s, c) => s + c.revenue, 0);
  const avgCtr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0.00';

  const selectedTargetingPopup = popups.find((p) => p.id === selectedTargetingPopupId) || null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#E5DDD0] shadow-sm">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#800020] font-semibold">
            Merchandising &amp; Growth
          </p>
          <h2 className="text-2xl font-serif font-semibold text-[#1A1614] mt-0.5">
            Promotions &amp; Campaign Management
          </h2>
          <p className="text-xs text-[#5E5852] mt-1">
            Control storefront banners, behaviour-triggered popups, frequency caps, and conversion attribution.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              setEditingBanner({
                title: '',
                subtitle: '',
                description: '',
                desktopImage: '',
                mobileImage: '',
                ctaText: 'Shop Collection',
                ctaUrl: '/shop',
                placement: 'homepage_secondary',
                targetCategory: '',
                isActive: true,
                priority: 10
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Banner
          </button>
          <button
            type="button"
            onClick={() =>
              setEditingPopup({
                name: '',
                campaignType: 'welcome',
                heading: '',
                description: '',
                offerBadge: 'FESTIVE OFFER',
                couponCode: 'FESTIVE15',
                imageUrl: '',
                ctaText: 'Claim Offer',
                ctaUrl: '/shop',
                isActive: true,
                priority: 10,
                targetingLogic: 'AND',
                targetingRules: { visitorType: 'new', minTimeOnSiteSeconds: 5 },
                frequencyMode: 'once_per_session',
                maxImpressionsPerVisitor: 3,
                minIntervalHours: 24,
                respectConsent: true
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#800020] text-[#800020] hover:bg-[#800020]/5 text-xs font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Popup
          </button>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5DDD0] text-xs font-medium text-[#5E5852] hover:text-[#1A1614]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Notice */}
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
            { id: 'overview', label: 'Campaign Overview', icon: Megaphone },
            { id: 'banners', label: `Banner Manager (${banners.length})`, icon: ImageIcon },
            { id: 'popups', label: `Popup Manager (${popups.length})`, icon: Layers },
            { id: 'targeting', label: 'Audience Targeting', icon: Target },
            { id: 'performance', label: 'Campaign Performance', icon: BarChart3 }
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

      {/* 1. CAMPAIGN OVERVIEW */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Active Banners', value: banners.filter((b) => b.isActive).length, sub: `${banners.length} total` },
              { label: 'Active Popups', value: popups.filter((p) => p.isActive).length, sub: `${popups.length} total` },
              { label: 'Total Impressions', value: totalImpressions.toLocaleString('en-IN'), sub: `${totalClicks} clicks` },
              { label: 'Average CTR', value: `${avgCtr}%`, sub: `${totalConversions} conversions` },
              { label: 'Attributed Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, sub: 'From tracked clicks' }
            ].map((card) => (
              <div key={card.label} className="bg-white p-4 rounded-2xl border border-[#E5DDD0] shadow-sm">
                <p className="text-[11px] uppercase tracking-wider text-[#5E5852] font-medium">{card.label}</p>
                <p className="text-2xl font-serif font-semibold text-[#1A1614] mt-1">{card.value}</p>
                <p className="text-[11px] text-[#800020] mt-1">{card.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-semibold text-base text-[#1A1614]">Live &amp; Scheduled Banners</h3>
                <button
                  type="button"
                  onClick={() => setSubTab('banners')}
                  className="text-xs text-[#800020] font-medium hover:underline"
                >
                  Manage all
                </button>
              </div>
              {banners.length === 0 ? (
                <p className="text-xs text-[#5E5852] py-6 text-center">
                  No promotional banners configured yet. Click &ldquo;New Banner&rdquo; to publish one.
                </p>
              ) : (
                <div className="space-y-2">
                  {banners.slice(0, 5).map((b) => (
                    <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1A1614] truncate">{b.title}</p>
                        <p className="text-[11px] text-[#5E5852]">{PLACEMENT_LABELS[b.placement]} · Priority {b.priority}</p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          b.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-700'
                        }`}
                      >
                        {b.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-semibold text-base text-[#1A1614]">Behaviour-Targeted Popups</h3>
                <button
                  type="button"
                  onClick={() => setSubTab('popups')}
                  className="text-xs text-[#800020] font-medium hover:underline"
                >
                  Manage all
                </button>
              </div>
              {popups.length === 0 ? (
                <p className="text-xs text-[#5E5852] py-6 text-center">
                  No popup campaigns configured yet. Click &ldquo;New Popup&rdquo; to create one.
                </p>
              ) : (
                <div className="space-y-2">
                  {popups.slice(0, 5).map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1A1614] truncate">{p.name || p.heading}</p>
                        <p className="text-[11px] text-[#5E5852]">{POPUP_TYPE_LABELS[p.campaignType]} · {p.frequencyMode.replace(/_/g, ' ')}</p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          p.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-700'
                        }`}
                      >
                        {p.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. BANNER MANAGER */}
      {subTab === 'banners' && (
        <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-sm overflow-hidden">
          {banners.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <ImageIcon className="w-8 h-8 text-[#D4AF37] mx-auto" />
              <p className="text-sm font-medium text-[#1A1614]">No promotional banners yet</p>
              <p className="text-xs text-[#5E5852]">
                Upload desktop and mobile creatives, schedule dates, and preview before publishing.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-[#5E5852] uppercase text-[10px] tracking-wider border-b border-[#E5DDD0]">
                  <tr>
                    <th className="px-4 py-3">Banner</th>
                    <th className="px-4 py-3">Placement</th>
                    <th className="px-4 py-3">Schedule</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DDD0]">
                  {banners.map((b) => (
                    <tr key={b.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {b.desktopImage ? (
                            <img src={b.desktopImage} alt={b.title} className="w-14 h-9 rounded object-cover border border-[#E5DDD0]" />
                          ) : (
                            <div className="w-14 h-9 rounded bg-[#FAF7F2] border border-[#E5DDD0] flex items-center justify-center text-[#5E5852]">
                              <ImageIcon className="w-4 h-4" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-[#1A1614]">{b.title}</p>
                            <p className="text-[11px] text-[#5E5852]">{b.ctaText || 'No CTA'} → {b.ctaUrl || '-'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#4A443F]">
                        {PLACEMENT_LABELS[b.placement]}
                        {b.targetCategory && <span className="block text-[10px] text-[#800020]">Category: {b.targetCategory}</span>}
                      </td>
                      <td className="px-4 py-3 text-[11px] text-[#5E5852]">
                        {b.startDate ? new Date(b.startDate).toLocaleDateString() : 'Immediate'} →{' '}
                        {b.endDate ? new Date(b.endDate).toLocaleDateString() : 'No end'}
                      </td>
                      <td className="px-4 py-3 font-mono">{b.priority}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleBannerActive(b)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                            b.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-700'
                          }`}
                        >
                          {b.isActive ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewBanner(b);
                            setPreviewMode('desktop');
                          }}
                          className="p-1.5 rounded-lg hover:bg-[#FAF7F2] text-[#5E5852]"
                          title="Preview"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingBanner(b)}
                          className="p-1.5 rounded-lg hover:bg-[#FAF7F2] text-[#800020]"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBanner(b.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. POPUP MANAGER */}
      {subTab === 'popups' && (
        <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-sm overflow-hidden">
          {popups.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Layers className="w-8 h-8 text-[#D4AF37] mx-auto" />
              <p className="text-sm font-medium text-[#1A1614]">No popup campaigns yet</p>
              <p className="text-xs text-[#5E5852]">
                Launch exit-intent offers, cart-abandonment incentives, or first-time visitor welcome popups.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-[#5E5852] uppercase text-[10px] tracking-wider border-b border-[#E5DDD0]">
                  <tr>
                    <th className="px-4 py-3">Campaign</th>
                    <th className="px-4 py-3">Type &amp; Offer</th>
                    <th className="px-4 py-3">Frequency Cap</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DDD0]">
                  {popups.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#1A1614]">{p.name || p.heading}</p>
                        <p className="text-[11px] text-[#5E5852] truncate max-w-xs">{p.heading}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-[#4A443F]">{POPUP_TYPE_LABELS[p.campaignType]}</span>
                        {p.couponCode && (
                          <span className="block text-[10px] font-mono text-[#800020]">Code: {p.couponCode}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[11px] text-[#5E5852]">
                        {p.frequencyMode.replace(/_/g, ' ')} · Max {p.maxImpressionsPerVisitor}x
                      </td>
                      <td className="px-4 py-3 font-mono">{p.priority}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => togglePopupActive(p)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                            p.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-700'
                          }`}
                        >
                          {p.isActive ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTargetingPopupId(p.id);
                            setSubTab('targeting');
                          }}
                          className="p-1.5 rounded-lg hover:bg-[#FAF7F2] text-[#5E5852]"
                          title="Targeting & Frequency"
                        >
                          <Target className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPopup(p)}
                          className="p-1.5 rounded-lg hover:bg-[#FAF7F2] text-[#800020]"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePopup(p.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 4. AUDIENCE TARGETING & FREQUENCY CONTROLS */}
      {subTab === 'targeting' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E5DDD0] shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif font-semibold text-lg text-[#1A1614]">
                Behaviour-Based Targeting &amp; Frequency Rules
              </h3>
              <p className="text-xs text-[#5E5852]">
                Combine visitor, scroll, exit-intent, cart, and category rules using AND/OR logic.
              </p>
            </div>
            <select
              value={selectedTargetingPopupId}
              onChange={(e) => setSelectedTargetingPopupId(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E5DDD0] text-xs bg-[#FAF7F2]"
            >
              {popups.length === 0 && <option value="">No popup campaigns</option>}
              {popups.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name || p.heading}
                </option>
              ))}
            </select>
          </div>

          {!selectedTargetingPopup ? (
            <p className="text-xs text-[#5E5852] py-6 text-center">
              Create a popup campaign first to configure audience targeting and frequency caps.
            </p>
          ) : (
            <PopupTargetingEditor
              popup={selectedTargetingPopup}
              products={products}
              saving={saving}
              onSave={(updated) => savePopup(updated)}
            />
          )}
        </div>
      )}

      {/* 5. CAMPAIGN PERFORMANCE */}
      {subTab === 'performance' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-[#E5DDD0] shadow-sm flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#5E5852] mb-1">Type</label>
              <select
                value={perfTypeFilter}
                onChange={(e) => setPerfTypeFilter(e.target.value as any)}
                className="px-3 py-2 rounded-xl border border-[#E5DDD0] text-xs"
              >
                <option value="all">All Campaigns</option>
                <option value="banner">Banners Only</option>
                <option value="popup">Popups Only</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#5E5852] mb-1">Status</label>
              <select
                value={perfStatusFilter}
                onChange={(e) => setPerfStatusFilter(e.target.value as any)}
                className="px-3 py-2 rounded-xl border border-[#E5DDD0] text-xs"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="scheduled">Scheduled</option>
                <option value="disabled">Disabled</option>
                <option value="expired">Expired</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#5E5852] mb-1">Start Date</label>
              <input
                type="date"
                value={perfStartDate}
                onChange={(e) => setPerfStartDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E5DDD0] text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#5E5852] mb-1">End Date</label>
              <input
                type="date"
                value={perfEndDate}
                onChange={(e) => setPerfEndDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E5DDD0] text-xs"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-[#5E5852] uppercase text-[10px] tracking-wider border-b border-[#E5DDD0]">
                <tr>
                  <th className="px-4 py-3">Campaign</th>
                  <th className="px-4 py-3">Kind</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Impressions</th>
                  <th className="px-4 py-3 text-right">Unique Visitors</th>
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
                    <td colSpan={10} className="px-4 py-8 text-center text-[#5E5852]">
                      No campaign performance records match your current filters.
                    </td>
                  </tr>
                ) : (
                  performance.map((row) => (
                    <tr key={`${row.campaignKind}-${row.campaignId}`} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-4 py-3 font-semibold text-[#1A1614]">{row.name}</td>
                      <td className="px-4 py-3 uppercase text-[10px] text-[#5E5852]">
                        {row.campaignKind} · {row.campaignType}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FAF7F2] border border-[#E5DDD0] uppercase">
                          {row.status}
                        </span>
                      </td>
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

      {/* BANNER EDITOR MODAL */}
      {editingBanner && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={saveBanner}
            className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E5DDD0] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E5DDD0] pb-3">
              <h3 className="font-serif text-lg font-semibold text-[#1A1614]">
                {editingBanner.id ? 'Edit Promotional Banner' : 'Create Promotional Banner'}
              </h3>
              <button type="button" onClick={() => setEditingBanner(null)} className="p-1 rounded-lg hover:bg-[#FAF7F2]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-medium mb-1">Banner Title *</label>
                <input
                  type="text"
                  required
                  value={editingBanner.title || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                  placeholder="e.g., Festive Brass Heritage Collection"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Subtitle / Eyebrow</label>
                <input
                  type="text"
                  value={editingBanner.subtitle || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                  placeholder="e.g., LIMITED SEASONAL EDIT"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Placement</label>
                <select
                  value={editingBanner.placement || 'homepage_secondary'}
                  onChange={(e) => setEditingBanner({ ...editingBanner, placement: e.target.value as BannerPlacement })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                >
                  {Object.entries(PLACEMENT_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium mb-1">Promotional Description</label>
                <textarea
                  rows={2}
                  value={editingBanner.description || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>

              {/* Desktop Image */}
              <div>
                <label className="block font-medium mb-1">Desktop Banner Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingBanner.desktopImage || ''}
                    onChange={(e) => setEditingBanner({ ...editingBanner, desktopImage: e.target.value })}
                    placeholder="https://... or upload"
                    className="flex-1 px-3 py-2 rounded-xl border border-[#E5DDD0]"
                  />
                  <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] cursor-pointer hover:border-[#800020]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingField === 'desktop' ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageUpload(f, (url) => setEditingBanner((prev) => ({ ...prev, desktopImage: url })), 'desktop');
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Mobile Image */}
              <div>
                <label className="block font-medium mb-1">Mobile Banner Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingBanner.mobileImage || ''}
                    onChange={(e) => setEditingBanner({ ...editingBanner, mobileImage: e.target.value })}
                    placeholder="https://... or upload"
                    className="flex-1 px-3 py-2 rounded-xl border border-[#E5DDD0]"
                  />
                  <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] cursor-pointer hover:border-[#800020]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingField === 'mobile' ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageUpload(f, (url) => setEditingBanner((prev) => ({ ...prev, mobileImage: url })), 'mobile');
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">CTA Button Text</label>
                <input
                  type="text"
                  value={editingBanner.ctaText || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, ctaText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Destination URL</label>
                <input
                  type="text"
                  value={editingBanner.ctaUrl || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, ctaUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                  placeholder="/shop or /product/..."
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Start Date (Optional)</label>
                <input
                  type="datetime-local"
                  value={editingBanner.startDate ? editingBanner.startDate.slice(0, 16) : ''}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, startDate: e.target.value ? new Date(e.target.value).toISOString() : null })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">End Date (Optional)</label>
                <input
                  type="datetime-local"
                  value={editingBanner.endDate ? editingBanner.endDate.slice(0, 16) : ''}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, endDate: e.target.value ? new Date(e.target.value).toISOString() : null })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Display Priority (1 = highest)</label>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={editingBanner.priority ?? 10}
                  onChange={(e) => setEditingBanner({ ...editingBanner, priority: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Target Category (for Category Banner)</label>
                <select
                  value={editingBanner.targetCategory || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, targetCategory: e.target.value })}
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
            </div>

            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={editingBanner.isActive !== false}
                onChange={(e) => setEditingBanner({ ...editingBanner, isActive: e.target.checked })}
                className="accent-[#800020]"
              />
              <span>Enable banner immediately (respecting schedule)</span>
            </label>

            <div className="flex items-center justify-between pt-3 border-t border-[#E5DDD0]">
              <button
                type="button"
                onClick={() => {
                  setPreviewBanner(editingBanner);
                  setPreviewMode('desktop');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E5DDD0] text-xs font-medium"
              >
                <Eye className="w-3.5 h-3.5" />
                Preview Banner
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingBanner(null)}
                  className="px-4 py-2 rounded-xl border border-[#E5DDD0] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#800020] text-white text-xs font-medium disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Banner'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* BANNER PREVIEW MODAL */}
      {previewBanner && (
        <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl border border-[#E5DDD0] shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-serif font-semibold">Banner Preview</span>
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs ${
                    previewMode === 'desktop' ? 'bg-[#800020] text-white' : 'bg-[#FAF7F2]'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" /> Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs ${
                    previewMode === 'mobile' ? 'bg-[#800020] text-white' : 'bg-[#FAF7F2]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" /> Mobile
                </button>
              </div>
              <button type="button" onClick={() => setPreviewBanner(null)} className="p-1.5 rounded-lg hover:bg-[#FAF7F2]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`mx-auto transition-all ${previewMode === 'mobile' ? 'max-w-[375px]' : 'w-full'}`}>
              <div className="relative overflow-hidden rounded-2xl border border-[#E5DDD0] bg-[#FAF7F2]">
                {(previewMode === 'mobile'
                  ? previewBanner.mobileImage || previewBanner.desktopImage
                  : previewBanner.desktopImage || previewBanner.mobileImage) && (
                  <img
                    src={
                      previewMode === 'mobile'
                        ? previewBanner.mobileImage || previewBanner.desktopImage
                        : previewBanner.desktopImage || previewBanner.mobileImage
                    }
                    alt={previewBanner.title || 'Preview'}
                    className="w-full h-56 object-cover"
                  />
                )}
                <div className="p-6 bg-gradient-to-r from-[#1A1614]/85 via-[#1A1614]/70 to-[#1A1614]/40 text-white">
                  {previewBanner.subtitle && (
                    <p className="text-[11px] uppercase tracking-widest text-[#D4AF37] font-semibold">
                      {previewBanner.subtitle}
                    </p>
                  )}
                  <h4 className="text-2xl font-serif font-semibold mt-1">{previewBanner.title}</h4>
                  {previewBanner.description && <p className="text-xs text-white/85 mt-1">{previewBanner.description}</p>}
                  {previewBanner.ctaText && (
                    <span className="inline-block mt-3 px-4 py-2 rounded-full bg-[#800020] text-white text-xs font-medium">
                      {previewBanner.ctaText}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP EDITOR MODAL */}
      {editingPopup && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E5DDD0] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5DDD0] pb-3">
              <h3 className="font-serif text-lg font-semibold text-[#1A1614]">
                {editingPopup.id ? 'Edit Popup Campaign' : 'Create Popup Campaign'}
              </h3>
              <button type="button" onClick={() => setEditingPopup(null)} className="p-1 rounded-lg hover:bg-[#FAF7F2]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Internal Campaign Name *</label>
                <input
                  type="text"
                  value={editingPopup.name || ''}
                  onChange={(e) => setEditingPopup({ ...editingPopup, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                  placeholder="e.g., Diwali Exit-Intent 15% Off"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Campaign Type</label>
                <select
                  value={editingPopup.campaignType || 'welcome'}
                  onChange={(e) => setEditingPopup({ ...editingPopup, campaignType: e.target.value as PopupCampaignType })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                >
                  {Object.entries(POPUP_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium mb-1">Popup Heading *</label>
                <input
                  type="text"
                  value={editingPopup.heading || ''}
                  onChange={(e) => setEditingPopup({ ...editingPopup, heading: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium mb-1">Promotional Description</label>
                <textarea
                  rows={2}
                  value={editingPopup.description || ''}
                  onChange={(e) => setEditingPopup({ ...editingPopup, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Offer Badge</label>
                <input
                  type="text"
                  value={editingPopup.offerBadge || ''}
                  onChange={(e) => setEditingPopup({ ...editingPopup, offerBadge: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                  placeholder="15% OFF FIRST ORDER"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Coupon Code (Optional)</label>
                <input
                  type="text"
                  value={editingPopup.couponCode || ''}
                  onChange={(e) => setEditingPopup({ ...editingPopup, couponCode: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0] font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium mb-1">Creative Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingPopup.imageUrl || ''}
                    onChange={(e) => setEditingPopup({ ...editingPopup, imageUrl: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-xl border border-[#E5DDD0]"
                    placeholder="https://... or upload"
                  />
                  <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingField === 'popup' ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageUpload(f, (url) => setEditingPopup((prev) => ({ ...prev, imageUrl: url })), 'popup');
                      }}
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">CTA Text</label>
                <input
                  type="text"
                  value={editingPopup.ctaText || ''}
                  onChange={(e) => setEditingPopup({ ...editingPopup, ctaText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Destination URL</label>
                <input
                  type="text"
                  value={editingPopup.ctaUrl || ''}
                  onChange={(e) => setEditingPopup({ ...editingPopup, ctaUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Start Date</label>
                <input
                  type="datetime-local"
                  value={editingPopup.startDate ? editingPopup.startDate.slice(0, 16) : ''}
                  onChange={(e) =>
                    setEditingPopup({ ...editingPopup, startDate: e.target.value ? new Date(e.target.value).toISOString() : null })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">End Date</label>
                <input
                  type="datetime-local"
                  value={editingPopup.endDate ? editingPopup.endDate.slice(0, 16) : ''}
                  onChange={(e) =>
                    setEditingPopup({ ...editingPopup, endDate: e.target.value ? new Date(e.target.value).toISOString() : null })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Priority (1 = highest)</label>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={editingPopup.priority ?? 10}
                  onChange={(e) => setEditingPopup({ ...editingPopup, priority: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Frequency</label>
                <select
                  value={editingPopup.frequencyMode || 'once_per_session'}
                  onChange={(e) => setEditingPopup({ ...editingPopup, frequencyMode: e.target.value as PopupFrequencyMode })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
                >
                  <option value="once_per_session">Once per session</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="custom">Custom interval</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E5DDD0]">
              <button
                type="button"
                onClick={() => setEditingPopup(null)}
                className="px-4 py-2 rounded-xl border border-[#E5DDD0] text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => savePopup(editingPopup)}
                className="px-5 py-2 rounded-xl bg-[#800020] text-white text-xs font-medium disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Popup'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PopupTargetingEditor: React.FC<{
  popup: PromoPopup;
  products: Product[];
  saving: boolean;
  onSave: (updated: PromoPopup) => void;
}> = ({ popup, products, saving, onSave }) => {
  const [draft, setDraft] = useState<PromoPopup>(popup);

  useEffect(() => {
    setDraft(popup);
  }, [popup]);

  const rules = draft.targetingRules || {};
  const updateRule = (patch: Partial<PromoPopup['targetingRules']>) => {
    setDraft((prev) => ({
      ...prev,
      targetingRules: { ...(prev.targetingRules || {}), ...patch }
    }));
  };

  return (
    <div className="space-y-6 text-xs">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
        <div>
          <label className="block font-semibold mb-1">Rule Combination Logic</label>
          <select
            value={draft.targetingLogic}
            onChange={(e) => setDraft({ ...draft, targetingLogic: e.target.value as 'AND' | 'OR' })}
            className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0] bg-white"
          >
            <option value="AND">Match ALL selected conditions (AND)</option>
            <option value="OR">Match ANY selected condition (OR)</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Frequency Mode</label>
          <select
            value={draft.frequencyMode}
            onChange={(e) => setDraft({ ...draft, frequencyMode: e.target.value as PopupFrequencyMode })}
            className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0] bg-white"
          >
            <option value="once_per_session">Once per session</option>
            <option value="daily">Once per day</option>
            <option value="weekly">Once per week</option>
            <option value="custom">Custom interval</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block font-semibold mb-1">Max / Visitor</label>
            <input
              type="number"
              min={1}
              max={100}
              value={draft.maxImpressionsPerVisitor}
              onChange={(e) => setDraft({ ...draft, maxImpressionsPerVisitor: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0] bg-white"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Min Hours Gap</label>
            <input
              type="number"
              min={0}
              max={720}
              value={draft.minIntervalHours}
              onChange={(e) => setDraft({ ...draft, minIntervalHours: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0] bg-white"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block font-medium mb-1">Visitor Type</label>
          <select
            value={rules.visitorType || 'all'}
            onChange={(e) => updateRule({ visitorType: e.target.value as any })}
            className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
          >
            <option value="all">All Visitors</option>
            <option value="new">New Visitors Only</option>
            <option value="returning">Returning Visitors Only</option>
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Min Time on Site (Seconds)</label>
          <input
            type="number"
            min={0}
            value={rules.minTimeOnSiteSeconds || 0}
            onChange={(e) => updateRule({ minTimeOnSiteSeconds: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Min Scroll Percentage (%)</label>
          <input
            type="number"
            min={0}
            max={100}
            value={rules.minScrollPercent || 0}
            onChange={(e) => updateRule({ minScrollPercent: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Min Pages Visited</label>
          <input
            type="number"
            min={1}
            value={rules.minPagesVisited || 1}
            onChange={(e) => updateRule({ minPagesVisited: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Specific Category Visited</label>
          <select
            value={rules.targetCategory || ''}
            onChange={(e) => updateRule({ targetCategory: e.target.value || undefined })}
            className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
          >
            <option value="">Any Category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Specific Product Visited</label>
          <select
            value={rules.targetProductId || ''}
            onChange={(e) => updateRule({ targetProductId: e.target.value || undefined })}
            className="w-full px-3 py-2 rounded-xl border border-[#E5DDD0]"
          >
            <option value="">Any Product</option>
            {products.map((prod) => (
              <option key={prod.id} value={prod.id}>
                {prod.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {[
          { key: 'firstTimeVisitOnly', label: 'First-time website visit only' },
          { key: 'exitIntent', label: 'Exit-intent trigger' },
          { key: 'requireAddToCart', label: 'Add-to-cart event occurred' },
          { key: 'requireCartAbandonment', label: 'Cart abandonment detected' },
          { key: 'returningCustomerOnly', label: 'Signed-in returning customers' }
        ].map((item) => (
          <label
            key={item.key}
            className="flex items-center gap-2 p-3 rounded-xl border border-[#E5DDD0] bg-[#FAF7F2]/60 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={Boolean((rules as any)[item.key])}
              onChange={(e) => updateRule({ [item.key]: e.target.checked })}
              className="accent-[#800020]"
            />
            <span>{item.label}</span>
          </label>
        ))}

        <label className="flex items-center gap-2 p-3 rounded-xl border border-[#E5DDD0] bg-[#FAF7F2]/60 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.respectConsent !== false}
            onChange={(e) => setDraft({ ...draft, respectConsent: e.target.checked })}
            className="accent-[#800020]"
          />
          <span>Respect visitor privacy consent</span>
        </label>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(draft)}
          className="px-5 py-2.5 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-medium"
        >
          {saving ? 'Saving Rules...' : 'Save Targeting & Frequency Rules'}
        </button>
      </div>
    </div>
  );
};
