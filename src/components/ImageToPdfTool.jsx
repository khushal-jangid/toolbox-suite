import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Download,
  FileText,
  ImagePlus,
  Share2,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const PAGE_SIZES = {
  a4: { label: 'A4', w: 595.28, h: 841.89 },
  letter: { label: 'Letter', w: 612, h: 792 },
  fit: { label: 'Fit to Image', w: null, h: null },
};

const MARGINS = {
  none: { label: 'None', px: 0 },
  small: { label: 'Small', px: 20 },
  medium: { label: 'Medium', px: 42 },
};

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function uint8ToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function fileToJpegBytes(file, quality) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Could not read ${file.name}`));
      el.src = url;
    });

    const maxDim = 2400;
    let w = img.naturalWidth || img.width;
    let h = img.naturalHeight || img.height;
    if (w > maxDim || h > maxDim) {
      const scale = Math.min(maxDim / w, maxDim / h);
      w = Math.round(w * scale);
      h = Math.round(h * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob) throw new Error(`Failed to encode ${file.name}`);
    const buf = await blob.arrayBuffer();
    return { bytes: new Uint8Array(buf), width: w, height: h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function ImageToPdfTool({ onBack, isNativeApp }) {
  const [images, setImages] = useState([]);
  const [pageSize, setPageSize] = useState('a4');
  const [orientation, setOrientation] = useState('auto'); // auto | portrait | landscape
  const [margin, setMargin] = useState('small');
  const [quality, setQuality] = useState(0.85);
  const [pdfName, setPdfName] = useState('toolbox-images');
  const [showSetup, setShowSetup] = useState(false);
  const [creating, setCreating] = useState(false);
  const [progress, setProgress] = useState('');
  const [status, setStatus] = useState(null); // { type: 'ok'|'err', text, uri? }

  const inputRef = useRef(null);
  const imagesRef = useRef(images);
  imagesRef.current = images;

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((item) => URL.revokeObjectURL(item.preview));
    };
  }, []);

  const handleFiles = (fileList) => {
    const picked = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (picked.length === 0) return;
    const additions = picked.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      name: file.name,
      size: file.size,
      preview: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...additions]);
    setStatus(null);
  };

  const moveItem = (index, delta) => {
    setImages((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const removeItem = (id) => {
    setImages((prev) => {
      const item = prev.find((x) => x.id === id);
      if (item) URL.revokeObjectURL(item.preview);
      return prev.filter((x) => x.id !== id);
    });
  };

  const clearAll = () => {
    images.forEach((item) => URL.revokeObjectURL(item.preview));
    setImages([]);
    setStatus(null);
  };

  const buildPdfBytes = async () => {
    const pdfDoc = await PDFDocument.create();
    const pad = MARGINS[margin]?.px ?? 0;

    for (let i = 0; i < images.length; i++) {
      setProgress(`Processing image ${i + 1} of ${images.length}...`);
      const { bytes, width, height } = await fileToJpegBytes(images[i].file, quality);
      const embedded = await pdfDoc.embedJpg(bytes);

      let pageW;
      let pageH;
      if (pageSize === 'fit') {
        pageW = width + pad * 2;
        pageH = height + pad * 2;
      } else {
        const base = PAGE_SIZES[pageSize];
        const isLandscape =
          orientation === 'landscape' || (orientation === 'auto' && width > height);
        pageW = isLandscape ? base.h : base.w;
        pageH = isLandscape ? base.w : base.h;
      }

      const page = pdfDoc.addPage([pageW, pageH]);
      const availW = Math.max(10, pageW - pad * 2);
      const availH = Math.max(10, pageH - pad * 2);
      const scale = Math.min(availW / width, availH / height);
      const drawW = width * scale;
      const drawH = height * scale;
      page.drawImage(embedded, {
        x: (pageW - drawW) / 2,
        y: (pageH - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }

    setProgress('Saving PDF...');
    return await pdfDoc.save();
  };

  const handleCreatePdf = async (mode = 'download') => {
    if (images.length === 0 || creating) return;
    setCreating(true);
    setStatus(null);
    try {
      const pdfBytes = await buildPdfBytes();
      const safeName = `${(pdfName.trim() || 'toolbox-images').replace(/[^a-zA-Z0-9._-]/g, '-')}.pdf`;

      if (isNativeApp) {
        const b64 = uint8ToBase64(pdfBytes);
        const dir = mode === 'share' ? Directory.Cache : Directory.Documents;
        const written = await Filesystem.writeFile({
          path: safeName,
          data: b64,
          directory: dir,
          recursive: true,
        });

        if (mode === 'share') {
          await Share.share({
            title: safeName,
            text: 'Created with ToolBox Suite',
            url: written.uri,
            dialogTitle: 'Share PDF',
          });
          setStatus({ type: 'ok', text: `Ready to share: ${safeName}` });
        } else {
          setStatus({
            type: 'ok',
            text: `Saved to Documents/${safeName} (${formatBytes(pdfBytes.length)})`,
            uri: written.uri,
            fileName: safeName,
          });
        }
      } else {
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = safeName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        setStatus({ type: 'ok', text: `Downloaded ${safeName} (${formatBytes(pdfBytes.length)})` });
      }
    } catch (err) {
      setStatus({ type: 'err', text: err?.message || 'Could not create PDF.' });
    } finally {
      setCreating(false);
      setProgress('');
    }
  };

  return (
    <section className="space-y-4 pb-24 sm:pb-6 max-w-3xl mx-auto">
      {/* Clean Non-Overlapping Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-700 dark:text-zinc-200 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold truncate">Images to PDF</h1>
            <p className="text-[11.5px] text-emerald-600 dark:text-emerald-400 font-medium">
              Built-in · 100% Offline &amp; Private
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" />
            Add images
          </button>
          <button
            type="button"
            disabled={images.length === 0 || creating}
            onClick={() => handleCreatePdf('download')}
            className="hidden sm:inline-flex h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {creating ? 'Creating...' : 'Create PDF'}
          </button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Empty Drop Zone */}
      {images.length === 0 ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-2xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#0d0d10] p-10 flex flex-col items-center justify-center gap-3 text-center hover:border-indigo-500 transition cursor-pointer"
        >
          <span className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </span>
          <div>
            <div className="font-bold text-base">Tap to select images</div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              JPG, PNG, WebP · Reorder pages, customize size, export PDF completely offline.
            </p>
          </div>
          <span className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            Choose Images
          </span>
        </button>
      ) : (
        <>
          {/* Image List */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0d10] overflow-hidden divide-y divide-zinc-100 dark:divide-zinc-800/80">
            <div className="px-4 py-2.5 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-900/60">
              <span className="font-semibold">{images.length} image{images.length > 1 ? 's' : ''} selected</span>
              <button
                type="button"
                onClick={clearAll}
                className="text-rose-500 hover:underline font-medium cursor-pointer"
              >
                Clear all
              </button>
            </div>

            {images.map((item, idx) => (
              <div key={item.id} className="px-3.5 py-2.5 flex items-center gap-3">
                <span className="font-mono text-xs text-zinc-400 w-5 text-center shrink-0">{idx + 1}</span>
                <img
                  src={item.preview}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover border border-zinc-200 dark:border-zinc-700 shrink-0 bg-zinc-100 dark:bg-zinc-900"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{item.name}</div>
                  <div className="text-[11px] text-zinc-500">{formatBytes(item.size)}</div>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label="Move up"
                    className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label="Move down"
                    className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove image"
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Collapsible Page Setup */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0d10] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowSetup((s) => !s)}
              className="w-full px-4 py-3 flex items-center justify-between text-sm font-semibold cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
                Page Setup
              </span>
              <span className="text-xs font-mono text-zinc-500 uppercase">
                {PAGE_SIZES[pageSize].label} · {orientation} · {margin}
              </span>
            </button>

            {showSetup && (
              <div className="px-4 pb-4 pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-500 block mb-1.5">File Name</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={pdfName}
                      onChange={(e) => setPdfName(e.target.value)}
                      className="flex-1 h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm outline-none focus:border-indigo-500"
                    />
                    <span className="text-xs font-mono text-zinc-500">.pdf</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-500 block mb-1.5">Page Size</label>
                    <select
                      value={pageSize}
                      onChange={(e) => setPageSize(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-xs font-medium outline-none"
                    >
                      <option value="a4">A4</option>
                      <option value="letter">Letter</option>
                      <option value="fit">Fit to Image</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-500 block mb-1.5">Orientation</label>
                    <select
                      value={orientation}
                      disabled={pageSize === 'fit'}
                      onChange={(e) => setOrientation(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-xs font-medium outline-none disabled:opacity-50"
                    >
                      <option value="auto">Auto</option>
                      <option value="portrait">Portrait</option>
                      <option value="landscape">Landscape</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-500 block mb-1.5">Margin</label>
                    <select
                      value={margin}
                      onChange={(e) => setMargin(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-xs font-medium outline-none"
                    >
                      <option value="none">None</option>
                      <option value="small">Small</option>
                      <option value="medium">Medium</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-zinc-500">Image Quality</span>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400">{Math.round(quality * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="0.95"
                    step="0.05"
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Status Toast */}
      {status && (
        <div
          className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium flex items-center justify-between gap-3 ${
            status.type === 'ok'
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
          }`}
        >
          <span className="flex items-center gap-2">
            {status.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            {status.text}
          </span>
          {status.uri && isNativeApp && (
            <button
              type="button"
              onClick={() => Share.share({ title: status.fileName, url: status.uri })}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
          )}
        </div>
      )}

      {/* Mobile Fixed Bottom Action Bar (zero header overlap!) */}
      {images.length > 0 && (
        <div className="sm:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-[#0d0d10]/95 backdrop-blur-md px-4 py-3 flex items-center gap-2.5">
          {isNativeApp && (
            <button
              type="button"
              disabled={creating}
              onClick={() => handleCreatePdf('share')}
              className="h-11 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Share2 className="w-4 h-4" /> Share
            </button>
          )}
          <button
            type="button"
            disabled={creating}
            onClick={() => handleCreatePdf('download')}
            className="flex-1 h-11 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {creating ? progress || 'Creating...' : `Create PDF (${images.length})`}
          </button>
        </div>
      )}
    </section>
  );
}
