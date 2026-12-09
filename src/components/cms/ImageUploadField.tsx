import React, { useState } from 'react';
import { Upload, X, Star, Eye, Image as ImageIcon, GripVertical, CheckCircle2, AlertCircle } from 'lucide-react';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function validateAndUploadImage(
  file: File,
  authToken: string
): Promise<{ url: string; filename: string; width: number; height: number }> {
  if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
    throw new Error(`"${file.name}" has unsupported format. Please use JPG, JPEG, PNG, or WebP.`);
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`"${file.name}" exceeds the 10 MB size limit.`);
  }

  // Read dimensions and automatically optimize/compress so uploads stay well under serverless body limits
  const objectUrl = URL.createObjectURL(file);
  let width = 0;
  let height = 0;
  let base64 = '';
  let uploadMime = file.type;
  let uploadFilename = file.name;

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error(`Unable to read image "${file.name}".`));
      i.src = objectUrl;
    });

    const encodeAt = (maxW: number, quality: number) => {
      const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, w, h);
      return { w, h, dataUrl: canvas.toDataURL('image/webp', quality) };
    };

    let encoded = encodeAt(1920, 0.84);
    if (encoded && encoded.dataUrl.length > 2_800_000) {
      encoded = encodeAt(1600, 0.72);
    }
    if (encoded && encoded.dataUrl.length > 2_800_000) {
      encoded = encodeAt(1280, 0.65);
    }

    if (encoded && encoded.dataUrl.startsWith('data:image/')) {
      width = encoded.w;
      height = encoded.h;
      base64 = encoded.dataUrl;
      uploadMime = 'image/webp';
      uploadFilename = file.name.replace(/\.[^.]+$/, '.webp');
    } else {
      width = img.naturalWidth;
      height = img.naturalHeight;
    }
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  if (!base64) {
    base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
      reader.readAsDataURL(file);
    });
  }

  const res = await fetch('/api/cms/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`
    },
    body: JSON.stringify({
      filename: uploadFilename,
      contentBase64: base64,
      mimeType: uploadMime
    })
  });

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    const rawText = await res.text().catch(() => '');
    if (res.status === 413 || rawText.toLowerCase().includes('entity too large')) {
      throw new Error(`"${file.name}" is too large for the upload server. Please try a smaller image.`);
    }
    throw new Error(rawText || `Upload failed with HTTP ${res.status}.`);
  }

  const data = await res.json();
  if (!res.ok || !data?.url) {
    throw new Error(data?.error || `Failed to upload "${file.name}".`);
  }

  return { url: data.url, filename: uploadFilename, width, height };
}

interface ImageUploadFieldProps {
  label: string;
  value?: string;
  onChange: (url: string) => void;
  authToken: string;
  helperText?: string;
  required?: boolean;
}

/**
 * Clean upload-only field: shows ONLY a small thumbnail preview + Upload/Replace/Remove button.
 * No raw URL text input is shown to the admin.
 */
export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  authToken,
  helperText,
  required
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const res = await validateAndUploadImage(file, authToken);
      onChange(res.url);
    } catch (err: any) {
      setError(err?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs uppercase tracking-wider text-stone-700 font-bold">
        {label} {required && <span className="text-[#800020]">*</span>}
      </label>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className="flex items-center gap-3 p-2.5 rounded-xl border border-stone-200 bg-stone-50 hover:border-[#800020]/40 transition-colors"
      >
        {value ? (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            title="Click to preview image"
            className="relative group w-16 h-12 rounded-lg overflow-hidden border border-stone-300 bg-white shrink-0 cursor-pointer"
          >
            <img src={value} alt={label} className="w-full h-full object-cover" />
            <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <Eye className="w-4 h-4 text-white" />
            </span>
          </button>
        ) : (
          <div className="w-16 h-12 rounded-lg border border-dashed border-stone-300 bg-white flex items-center justify-center text-stone-400 shrink-0">
            <ImageIcon className="w-5 h-5" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-stone-800 truncate">
            {value ? 'Image uploaded' : 'No image uploaded yet'}
          </p>
          {helperText && <p className="text-[11px] text-stone-500 truncate">{helperText}</p>}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-[11px] font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : value ? 'Replace' : 'Upload'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = '';
              }}
              className="hidden"
            />
          </label>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              title="Remove image"
              className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-red-50 text-red-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="text-[11px] text-red-600 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" />
          {error}
        </p>
      )}

      {lightboxOpen && value && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[150] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="relative max-w-3xl max-h-[85vh] bg-white rounded-2xl p-2 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-stone-900 shadow flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <img src={value} alt={label} className="max-h-[80vh] rounded-xl object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};

export interface ProductImagesValue {
  main: string;
  waterView?: string;
  engraving?: string;
  lifestyle?: string;
  giftBox?: string;
}

interface ProductGalleryUploaderProps {
  images: ProductImagesValue;
  onChange: (next: ProductImagesValue) => void;
  authToken: string;
}

/**
 * Multi-image uploader for Product Gallery (4 images).
 * Lets admin upload multiple images at once, preview thumbnails, reorder, and pick which image is Primary (1st).
 */
export const ProductGalleryUploader: React.FC<ProductGalleryUploaderProps> = ({
  images,
  onChange,
  authToken
}) => {
  const [uploading, setUploading] = useState(false);
  const [progressText, setProgressText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  // Ordered 4 slots: 0=main/waterView, 1=engraving, 2=lifestyle, 3=giftBox
  const slots: Array<{ key: keyof ProductImagesValue; label: string; url: string }> = [
    { key: 'main', label: 'Primary (1st)', url: images.main || images.waterView || '' },
    { key: 'engraving', label: 'Position 2', url: images.engraving || '' },
    { key: 'lifestyle', label: 'Position 3', url: images.lifestyle || '' },
    { key: 'giftBox', label: 'Position 4', url: images.giftBox || '' }
  ];

  const commitSlots = (urls: string[]) => {
    const [u0 = '', u1 = '', u2 = '', u3 = ''] = urls;
    onChange({
      main: u0,
      waterView: u0,
      engraving: u1,
      lifestyle: u2,
      giftBox: u3
    });
  };

  const handleMultipleUpload = async (fileList: FileList) => {
    const files = Array.from(fileList).slice(0, 4);
    if (files.length === 0) return;

    setError(null);
    setUploading(true);
    const currentUrls = slots.map((s) => s.url);

    try {
      for (let i = 0; i < files.length; i++) {
        setProgressText(`Uploading ${i + 1} of ${files.length}...`);
        const res = await validateAndUploadImage(files[i], authToken);
        // Prevent duplicate URLs
        if (currentUrls.includes(res.url)) continue;
        const emptyIdx = currentUrls.findIndex((u) => !u);
        if (emptyIdx !== -1) {
          currentUrls[emptyIdx] = res.url;
        } else {
          // If all 4 filled, replace sequentially from slot 0..3
          currentUrls[i % 4] = res.url;
        }
      }
      commitSlots(currentUrls);
    } catch (err: any) {
      setError(err?.message || 'Failed to upload one or more images.');
    } finally {
      setUploading(false);
      setProgressText(null);
    }
  };

  const handleReplaceSlot = async (idx: number, file: File) => {
    setError(null);
    setUploading(true);
    setProgressText(`Uploading position ${idx + 1}...`);
    try {
      const res = await validateAndUploadImage(file, authToken);
      const next = slots.map((s) => s.url);
      next[idx] = res.url;
      commitSlots(next);
    } catch (err: any) {
      setError(err?.message || 'Failed to replace image.');
    } finally {
      setUploading(false);
      setProgressText(null);
    }
  };

  const setAsPrimary = (idx: number) => {
    if (idx === 0) return;
    const next = slots.map((s) => s.url);
    const chosen = next[idx];
    if (!chosen) return;
    next[idx] = next[0];
    next[0] = chosen;
    commitSlots(next);
  };

  const handleDropReorder = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const next = slots.map((s) => s.url);
    const [moved] = next.splice(dragIdx, 1);
    next.splice(targetIdx, 0, moved);
    setDragIdx(null);
    commitSlots(next);
  };

  return (
    <div className="sm:col-span-2 space-y-3 p-4 rounded-xl bg-stone-50 border border-stone-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wider text-stone-800 font-bold">
            Product Gallery Images (4 Positions)
          </p>
          <p className="text-[11px] text-stone-500">
            Upload up to 4 images at once, drag to reorder, and select which image appears first (Primary).
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-semibold cursor-pointer shrink-0">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? progressText || 'Uploading...' : 'Upload Images'}</span>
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

      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5" />
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {slots.map((slot, idx) => (
          <div
            key={slot.key}
            draggable={Boolean(slot.url)}
            onDragStart={() => setDragIdx(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDropReorder(idx)}
            className={`p-2 rounded-xl border bg-white space-y-2 transition-all ${
              idx === 0 ? 'border-[#800020] ring-1 ring-[#800020]/30' : 'border-stone-200'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-semibold">
              <span className={idx === 0 ? 'text-[#800020] flex items-center gap-1' : 'text-stone-500'}>
                {idx === 0 ? (
                  <>
                    <Star className="w-3 h-3 fill-[#D4AF37] text-[#D4AF37]" /> Primary
                  </>
                ) : (
                  `#${idx + 1}`
                )}
              </span>
              {slot.url && <GripVertical className="w-3.5 h-3.5 text-stone-400 cursor-grab" />}
            </div>

            {slot.url ? (
              <button
                type="button"
                onClick={() => setPreviewUrl(slot.url)}
                className="relative group w-full h-24 rounded-lg overflow-hidden border border-stone-200 bg-stone-100 block cursor-pointer"
              >
                <img src={slot.url} alt={`Product view ${idx + 1}`} className="w-full h-full object-cover" />
                <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Eye className="w-4 h-4 text-white" />
                </span>
              </button>
            ) : (
              <label className="w-full h-24 rounded-lg border border-dashed border-stone-300 bg-stone-50 flex flex-col items-center justify-center text-stone-400 cursor-pointer hover:border-[#800020]">
                <Upload className="w-4 h-4 mb-1" />
                <span className="text-[10px]">Upload</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleReplaceSlot(idx, f);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>
            )}

            <div className="flex items-center justify-between gap-1">
              {idx > 0 && slot.url ? (
                <button
                  type="button"
                  onClick={() => setAsPrimary(idx)}
                  className="flex-1 py-1 px-1.5 rounded-lg bg-[#FAF7F2] hover:bg-[#800020] hover:text-white text-[10px] font-semibold text-[#800020] transition-colors cursor-pointer"
                >
                  Set Primary
                </button>
              ) : (
                <span className="flex-1 text-[10px] text-emerald-700 font-medium flex items-center gap-0.5">
                  {slot.url && idx === 0 ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> First
                    </>
                  ) : (
                    ''
                  )}
                </span>
              )}

              {slot.url && (
                <>
                  <label className="p-1 rounded-lg hover:bg-stone-100 text-stone-600 cursor-pointer" title="Replace">
                    <Upload className="w-3 h-3" />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleReplaceSlot(idx, f);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const next = slots.map((s) => s.url);
                      next[idx] = '';
                      commitSlots(next);
                    }}
                    title="Remove"
                    className="p-1 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {previewUrl && (
        <div
          onClick={() => setPreviewUrl(null)}
          className="fixed inset-0 z-[150] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="relative max-w-3xl max-h-[85vh] bg-white rounded-2xl p-2 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewUrl(null)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-stone-900 shadow flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <img src={previewUrl} alt="Preview" className="max-h-[80vh] rounded-xl object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
