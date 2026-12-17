import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Save,
  Eye,
  MoreVertical,
  Copy,
  Trash2,
  Upload,
  Star,
  GripVertical,
  X,
  ChevronDown,
  ChevronUp,
  Bold,
  Italic,
  List,
  Minus,
  Plus,
  AlertCircle,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { Product } from '../../types';
import { validateAndUploadImage } from './ImageUploadField';

interface CmsProductEditorProps {
  product: Product | null; // null = creating new product
  authToken: string;
  onBack: () => void;
  onSaved: (saved: Product, isNew: boolean) => void;
  onDuplicated?: (duplicated: Product) => void;
  onDeleted?: (deletedId: string) => void;
}

const CATEGORIES: Array<{ id: Product['category']; label: string }> = [
  { id: 'diyas-candle-holders', label: 'Diyas & Candle Holders' },
  { id: 'candles-fragrance', label: 'Candles & Fragrance' },
  { id: 'festive-decorations', label: 'Festive Decorations' },
  { id: 'home-accents', label: 'Home Accents' },
  { id: 'table-decor', label: 'Table Décor' },
  { id: 'gifts-hampers', label: 'Gifts & Hampers' }
];

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/<[^>]*>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildInitialState(product: Product | null): Product {
  if (product) {
    return {
      ...product,
      status: product.status || (product.visible === false ? 'draft' : 'active'),
      visible: product.visible !== false && product.status !== 'draft',
      lowStockThreshold: product.lowStockThreshold ?? 5,
      newArrival: Boolean(product.newArrival),
      slug: product.slug || product.seo?.slug || product.id
    };
  }
  return {
    id: '',
    name: '',
    sku: '',
    category: 'diyas-candle-holders',
    categoryLabel: 'Diyas & Candle Holders',
    price: 0,
    originalPrice: undefined,
    costPrice: undefined,
    material: 'Pure Brass',
    craftHeritage: 'Moradabad Artisan Guild',
    weight: '1.2 kg',
    dimensions: 'Standard Atelier Dimensions',
    stock: 10,
    lowStockThreshold: 5,
    featured: false,
    bestseller: false,
    newArrival: false,
    status: 'active',
    visible: true,
    rating: 5.0,
    reviewsCount: 0,
    images: { main: '' },
    description: '',
    specifications: {
      materialCraft: '',
      dimensionsWeight: '',
      ritualCare: '',
      inTheBox: ''
    },
    slug: '',
    seo: {}
  };
}

export const CmsProductEditor: React.FC<CmsProductEditorProps> = ({
  product,
  authToken,
  onBack,
  onSaved,
  onDuplicated,
  onDeleted
}) => {
  const isNew = !product?.id;
  const [form, setForm] = useState<Product>(() => buildInitialState(product));
  const [baselineJson, setBaselineJson] = useState<string>(() => JSON.stringify(buildInitialState(product)));

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [seoOpen, setSeoOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const descRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const initial = buildInitialState(product);
    setForm(initial);
    setBaselineJson(JSON.stringify(initial));
    if (descRef.current) {
      descRef.current.innerHTML = initial.description || '';
    }
  }, [product?.id]);

  const isDirty = useMemo(() => JSON.stringify(form) !== baselineJson, [form, baselineJson]);

  // Warn before browser tab unload if unsaved changes exist
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  // Extract compact array of uploaded images (max 4, no empty placeholders)
  const imageList = useMemo(() => {
    const raw = [
      form.images?.main || form.images?.waterView || '',
      form.images?.engraving || '',
      form.images?.lifestyle || '',
      form.images?.giftBox || ''
    ];
    return Array.from(new Set(raw.filter(Boolean))).slice(0, 4);
  }, [form.images]);

  const commitImageList = (urls: string[]) => {
    const clean = urls.filter(Boolean).slice(0, 4);
    setForm((prev) => ({
      ...prev,
      images: {
        main: clean[0] || '',
        waterView: clean[0] || '',
        engraving: clean[1] || '',
        lifestyle: clean[2] || '',
        giftBox: clean[3] || ''
      }
    }));
  };

  const handleMultiUpload = async (fileList: FileList) => {
    const remainingSlots = 4 - imageList.length;
    if (remainingSlots <= 0) {
      setNotice({ type: 'error', text: 'Maximum of 4 product images reached. Remove or replace an image first.' });
      return;
    }
    const files = Array.from(fileList).slice(0, remainingSlots);
    setUploading(true);
    setNotice(null);
    const next = [...imageList];

    try {
      for (let i = 0; i < files.length; i++) {
        setUploadProgress(`Uploading ${i + 1} of ${files.length}...`);
        const res = await validateAndUploadImage(files[i], authToken);
        if (!next.includes(res.url)) {
          next.push(res.url);
        }
      }
      commitImageList(next);
      setNotice({ type: 'success', text: 'Images uploaded and optimized.' });
    } catch (err: any) {
      setNotice({ type: 'error', text: err?.message || 'Image upload failed.' });
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  const handleReplaceImage = async (idx: number, file: File) => {
    setUploading(true);
    setUploadProgress('Replacing image...');
    try {
      const res = await validateAndUploadImage(file, authToken);
      const next = [...imageList];
      next[idx] = res.url;
      commitImageList(next);
    } catch (err: any) {
      setNotice({ type: 'error', text: err?.message || 'Failed to replace image.' });
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  const handleSetPrimary = (idx: number) => {
    if (idx === 0 || !imageList[idx]) return;
    const next = [...imageList];
    const [chosen] = next.splice(idx, 1);
    next.unshift(chosen);
    commitImageList(next);
  };

  const handleDropReorder = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const next = [...imageList];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(targetIdx, 0, moved);
    setDragIdx(null);
    commitImageList(next);
  };

  // Live Pricing & Margin Calculations
  const sellingPrice = Number(form.price || 0);
  const mrp = Number(form.originalPrice || 0);
  const cost = Number(form.costPrice || 0);

  const discountPct =
    mrp > sellingPrice && mrp > 0 ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;
  const grossProfit = form.costPrice !== undefined && form.costPrice !== null ? sellingPrice - cost : null;
  const profitMarginPct =
    grossProfit !== null && sellingPrice > 0 ? Number(((grossProfit / sellingPrice) * 100).toFixed(1)) : null;

  // Automatic Stock Status
  const threshold = Number(form.lowStockThreshold ?? 5);
  const stockStatus =
    form.stock <= 0
      ? { label: 'Out of stock', cls: 'bg-red-50 text-red-700 border-red-200' }
      : form.stock <= threshold
        ? { label: 'Low stock', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
        : { label: 'In stock', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };

  // Synchronized Status <-> Visible on website
  const setStatusSynced = (status: 'active' | 'draft') => {
    setForm((prev) => ({
      ...prev,
      status,
      visible: status === 'active'
    }));
  };

  const applyFormat = (cmd: 'bold' | 'italic' | 'insertUnorderedList') => {
    document.execCommand(cmd, false);
    if (descRef.current) {
      setForm((prev) => ({ ...prev, description: descRef.current?.innerHTML || '' }));
    }
  };

  // Auto-generated SEO defaults
  const autoSlug = slugify(form.name || form.id || 'product');
  const effectiveSlug = form.seo?.slug || form.slug || autoSlug;
  const effectiveSeoTitle = form.seo?.title || (form.name ? `${form.name} | Sajavat` : 'Sajavat Product');
  const effectiveSeoDesc =
    form.seo?.description || stripHtml(form.description || '').slice(0, 155);

  const handleSave = async () => {
    if (saving) return;
    if (!form.name.trim()) {
      setNotice({ type: 'error', text: 'Product name is required.' });
      return;
    }
    if (!form.price || form.price <= 0) {
      setNotice({ type: 'error', text: 'Selling price must be greater than ₹0.' });
      return;
    }

    setSaving(true);
    setNotice(null);

    const payload: Product = {
      ...form,
      name: form.name.trim(),
      slug: effectiveSlug,
      seo: {
        title: form.seo?.title || '',
        description: form.seo?.description || '',
        slug: effectiveSlug
      }
    };

    try {
      const url = isNew ? '/api/cms/products' : `/api/cms/products/${form.id}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to save product.');
      }
      const savedProduct: Product = data.product || payload;
      setForm(savedProduct);
      setBaselineJson(JSON.stringify(savedProduct));
      setNotice({ type: 'success', text: isNew ? 'Product created.' : 'Changes saved.' });
      onSaved(savedProduct, isNew);
    } catch (err: any) {
      setNotice({ type: 'error', text: err?.message || 'Unable to save product.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async () => {
    setMenuOpen(false);
    if (!form.id) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/cms/products/${form.id}/duplicate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to duplicate product.');
      onDuplicated?.(data.product);
    } catch (err: any) {
      setNotice({ type: 'error', text: err?.message || 'Duplicate failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!form.id) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/cms/products/${form.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Delete failed.');
      setConfirmDeleteOpen(false);
      onDeleted?.(form.id);
    } catch (err: any) {
      setNotice({ type: 'error', text: err?.message || 'Delete failed.' });
      setSaving(false);
    }
  };

  const requestBack = () => {
    if (isDirty) {
      setConfirmLeaveOpen(true);
    } else {
      onBack();
    }
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Sticky Minimal Top Header */}
      <div className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-stone-200 -mx-4 px-4 sm:-mx-6 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={requestBack}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Products</span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-semibold text-stone-900 truncate">
                {isNew ? 'Add product' : form.name || 'Edit product'}
              </h2>
              {isDirty && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800 shrink-0">
                  Unsaved changes
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#800020] hover:bg-[#66001A] text-white text-xs font-medium shadow-xs disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save changes'}</span>
          </button>

          {!isNew && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="More product actions"
                className="p-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 cursor-pointer"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-xl border border-stone-200 shadow-lg py-1 z-40 text-xs">
                  <button
                    type="button"
                    onClick={handleDuplicate}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-stone-50 text-stone-700 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Duplicate product
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmDeleteOpen(true);
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-red-50 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete product
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs border ${
            notice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {notice.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {notice.text}
        </div>
      )}

      {/* Compact Two-Column Shopify-Style Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Card 1: Product Information */}
          <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-700 mb-1">Product name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Mayura Peacock Brass Urli"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:border-[#800020]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-700 mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => {
                    const cat = CATEGORIES.find((c) => c.id === e.target.value);
                    setForm({
                      ...form,
                      category: e.target.value as Product['category'],
                      categoryLabel: cat?.label || form.categoryLabel
                    });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-900 bg-white focus:outline-none focus:border-[#800020]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Description</label>
              <div className="rounded-lg border border-stone-300 overflow-hidden focus-within:border-[#800020]">
                <div className="flex items-center gap-1 px-2 py-1.5 bg-stone-50 border-b border-stone-200">
                  <button
                    type="button"
                    onClick={() => applyFormat('bold')}
                    className="p-1 rounded hover:bg-stone-200 text-stone-700"
                    title="Bold"
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormat('italic')}
                    className="p-1 rounded hover:bg-stone-200 text-stone-700"
                    title="Italic"
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormat('insertUnorderedList')}
                    className="p-1 rounded hover:bg-stone-200 text-stone-700"
                    title="Bullet list"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div
                  ref={descRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={(e) => {
                    const html = e.currentTarget.innerHTML;
                    setForm((prev) => ({ ...prev, description: html }));
                  }}
                  className="min-h-[110px] p-3 text-sm text-stone-900 focus:outline-none prose prose-sm max-w-none"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Media (Compact Upload + Uploaded Thumbnails Only) */}
          <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-stone-900">Images</h3>
                <p className="text-xs text-stone-500">
                  Upload up to 4 images. Drag to reorder — the first image is the primary photo.
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#800020] hover:bg-[#66001A] text-white text-xs font-medium cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? uploadProgress || 'Uploading...' : 'Upload images'}</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={(e) => {
                    if (e.target.files) handleMultiUpload(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>
            </div>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.length) handleMultiUpload(e.dataTransfer.files);
              }}
              className="rounded-lg border border-dashed border-stone-300 bg-stone-50/70 p-3"
            >
              {imageList.length === 0 ? (
                <p className="text-xs text-stone-500 text-center py-4">
                  Drag &amp; drop product images here, or click &ldquo;Upload images&rdquo; (JPG, PNG, WebP).
                </p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {imageList.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      draggable
                      onDragStart={() => setDragIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropReorder(idx)}
                      className={`group relative w-28 rounded-lg border bg-white p-1.5 space-y-1.5 ${
                        idx === 0 ? 'border-[#800020] ring-1 ring-[#800020]/30' : 'border-stone-200'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className={idx === 0 ? 'text-[#800020] font-semibold flex items-center gap-0.5' : 'text-stone-500'}>
                          {idx === 0 ? (
                            <>
                              <Star className="w-2.5 h-2.5 fill-[#D4AF37] text-[#D4AF37]" /> Primary
                            </>
                          ) : (
                            `#${idx + 1}`
                          )}
                        </span>
                        <GripVertical className="w-3 h-3 text-stone-400 cursor-grab" />
                      </div>

                      <button
                        type="button"
                        onClick={() => setLightboxUrl(url)}
                        className="w-full h-20 rounded overflow-hidden bg-stone-100 block cursor-pointer"
                        title="Preview image"
                      >
                        <img src={url} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>

                      <div className="flex items-center justify-between gap-1 text-[10px]">
                        {idx > 0 ? (
                          <button
                            type="button"
                            onClick={() => handleSetPrimary(idx)}
                            className="text-[#800020] hover:underline font-medium cursor-pointer"
                          >
                            Set primary
                          </button>
                        ) : (
                          <span className="text-emerald-700 font-medium">First</span>
                        )}
                        <div className="flex items-center gap-1">
                          <label className="text-stone-500 hover:text-stone-900 cursor-pointer" title="Replace">
                            <Upload className="w-3 h-3" />
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleReplaceImage(idx, f);
                                e.target.value = '';
                              }}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => commitImageList(imageList.filter((_, i) => i !== idx))}
                            className="text-red-500 hover:text-red-700 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Card 3: Pricing + Live Margin Calculations */}
          <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-4">
            <h3 className="text-sm font-semibold text-stone-900">Pricing</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Original price / MRP (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.originalPrice ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, originalPrice: e.target.value ? Number(e.target.value) : undefined })
                  }
                  placeholder="Optional"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:border-[#800020]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Selling price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.price || ''}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:border-[#800020]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Purchase cost (₹) <span className="text-stone-400 font-normal">· Internal</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.costPrice ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, costPrice: e.target.value !== '' ? Number(e.target.value) : undefined })
                  }
                  placeholder="Never shown to buyers"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:border-[#800020]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-stone-100 text-xs">
              <div className="p-2.5 rounded-lg bg-stone-50">
                <span className="text-stone-500 block">Discount</span>
                <span className="font-semibold text-stone-900 text-sm">{discountPct}%</span>
              </div>
              <div className="p-2.5 rounded-lg bg-stone-50">
                <span className="text-stone-500 block">Gross profit</span>
                <span className="font-semibold text-stone-900 text-sm">
                  {grossProfit !== null ? `₹${grossProfit.toLocaleString('en-IN')}` : '—'}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-stone-50">
                <span className="text-stone-500 block">Profit margin</span>
                <span className="font-semibold text-stone-900 text-sm">
                  {profitMarginPct !== null ? `${profitMarginPct}%` : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: Inventory */}
          <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-stone-900">Inventory</h3>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${stockStatus.cls}`}>
                {stockStatus.label}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Available stock</label>
                <div className="flex items-center border border-stone-300 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, stock: Math.max(0, (form.stock || 0) - 1) })}
                    className="px-2.5 py-2 bg-stone-50 hover:bg-stone-100 text-stone-700 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Math.max(0, Number(e.target.value) || 0) })}
                    className="w-full text-center py-2 text-sm text-stone-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, stock: (form.stock || 0) + 1 })}
                    className="px-2.5 py-2 bg-stone-50 hover:bg-stone-100 text-stone-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">SKU (optional)</label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="Auto-generated if blank"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:border-[#800020]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Low-stock threshold</label>
                <input
                  type="number"
                  min={0}
                  value={form.lowStockThreshold ?? 5}
                  onChange={(e) => setForm({ ...form, lowStockThreshold: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:border-[#800020]"
                />
              </div>
            </div>
          </div>

          {/* Card 5: Collapsed Optional SEO Settings */}
          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setSeoOpen((o) => !o)}
              className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-sm font-semibold text-stone-900 hover:bg-stone-50 cursor-pointer"
            >
              <span>Search engine listing (SEO)</span>
              {seoOpen ? <ChevronUp className="w-4 h-4 text-stone-500" /> : <ChevronDown className="w-4 h-4 text-stone-500" />}
            </button>

            {seoOpen && (
              <div className="p-4 sm:p-5 border-t border-stone-200 space-y-4">
                {/* Live SERP Preview */}
                <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
                  <p className="text-[11px] text-stone-500">https://sajavat.shop/product/{effectiveSlug}</p>
                  <p className="text-sm font-medium text-[#1a0dab]">{effectiveSeoTitle}</p>
                  <p className="text-xs text-stone-600 line-clamp-2">
                    {effectiveSeoDesc || 'Product description preview will appear here.'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">SEO title</label>
                  <input
                    type="text"
                    value={form.seo?.title || ''}
                    onChange={(e) => setForm({ ...form, seo: { ...form.seo, title: e.target.value } })}
                    placeholder={effectiveSeoTitle}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Meta description</label>
                  <textarea
                    rows={2}
                    value={form.seo?.description || ''}
                    onChange={(e) => setForm({ ...form, seo: { ...form.seo, description: e.target.value } })}
                    placeholder={effectiveSeoDesc}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">URL slug</label>
                  <input
                    type="text"
                    value={form.seo?.slug ?? form.slug ?? ''}
                    onChange={(e) => {
                      const val = slugify(e.target.value);
                      setForm({ ...form, slug: val, seo: { ...form.seo, slug: val } });
                    }}
                    placeholder={autoSlug}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm font-mono"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDEBAR (4 cols): Status & Visibility */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-semibold text-stone-900">Status</h3>
            <select
              value={form.status || 'active'}
              onChange={(e) => setStatusSynced(e.target.value as 'active' | 'draft')}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:border-[#800020]"
            >
              <option value="active">Active</option>
              <option value="draft">Draft</option>
            </select>
            <p className="text-xs text-stone-500">
              {form.status === 'draft'
                ? 'Hidden from the live storefront until set to Active.'
                : 'Published and visible to customers on Sajavat.'}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-semibold text-stone-900">Product visibility</h3>
            <div className="space-y-2.5 text-sm">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-stone-700">Visible on website</span>
                <input
                  type="checkbox"
                  checked={form.visible !== false && form.status !== 'draft'}
                  onChange={(e) => setStatusSynced(e.target.checked ? 'active' : 'draft')}
                  className="accent-[#800020] w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-stone-700">Featured on homepage</span>
                <input
                  type="checkbox"
                  checked={Boolean(form.featured)}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="accent-[#800020] w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-stone-700">Bestseller</span>
                <input
                  type="checkbox"
                  checked={Boolean(form.bestseller)}
                  onChange={(e) => setForm({ ...form, bestseller: e.target.checked })}
                  className="accent-[#800020] w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-stone-700">New arrival</span>
                <input
                  type="checkbox"
                  checked={Boolean(form.newArrival)}
                  onChange={(e) => setForm({ ...form, newArrival: e.target.checked })}
                  className="accent-[#800020] w-4 h-4"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Storefront Product Preview Modal */}
      {previewOpen && (
        <div
          onClick={() => setPreviewOpen(false)}
          className="fixed inset-0 z-[130] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-2xl rounded-2xl border border-stone-200 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between">
              <span className="text-sm font-semibold text-stone-900">Storefront Preview</span>
              <div className="flex items-center gap-3">
                {form.id && (
                  <a
                    href={`/products/${effectiveSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#800020] hover:underline"
                  >
                    Open live page <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <button type="button" onClick={() => setPreviewOpen(false)} className="p-1 text-stone-500 hover:text-stone-900">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="aspect-square rounded-xl overflow-hidden bg-stone-100 border border-stone-200">
                {imageList[0] ? (
                  <img src={imageList[0]} alt={form.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">No image</div>
                )}
              </div>
              <div className="space-y-3">
                <span className="text-[11px] uppercase tracking-wider text-stone-500">{form.categoryLabel}</span>
                <h4 className="font-serif text-2xl text-stone-900">{form.name || 'Untitled Product'}</h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-semibold text-stone-900">₹{sellingPrice.toLocaleString('en-IN')}</span>
                  {mrp > sellingPrice && (
                    <>
                      <span className="text-sm line-through text-stone-400">₹{mrp.toLocaleString('en-IN')}</span>
                      <span className="text-xs font-semibold text-[#800020]">{discountPct}% OFF</span>
                    </>
                  )}
                </div>
                <p className="text-xs text-stone-600 leading-relaxed line-clamp-5">{stripHtml(form.description || '')}</p>
                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${stockStatus.cls}`}>
                  {stockStatus.label}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Image Preview */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-[140] bg-black/75 flex items-center justify-center p-4"
        >
          <img src={lightboxUrl} alt="Product preview" className="max-h-[85vh] rounded-xl object-contain" />
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDeleteOpen && (
        <div className="fixed inset-0 z-[140] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-xl border border-stone-200 shadow-xl p-5 space-y-3 text-sm">
            <h4 className="font-semibold text-stone-900">Delete product?</h4>
            <p className="text-xs text-stone-600">
              Permanently delete <strong>{form.name}</strong>? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-stone-300 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved Changes Warning */}
      {confirmLeaveOpen && (
        <div className="fixed inset-0 z-[140] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-xl border border-stone-200 shadow-xl p-5 space-y-3 text-sm">
            <h4 className="font-semibold text-stone-900">Discard unsaved changes?</h4>
            <p className="text-xs text-stone-600">
              You have unsaved changes to this product. Leaving now will discard them.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmLeaveOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-stone-300 text-xs font-medium"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmLeaveOpen(false);
                  onBack();
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#800020] text-white text-xs font-medium"
              >
                Discard &amp; leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
