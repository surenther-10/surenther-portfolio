import { useEffect, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

// Persistent in-memory preview cache so every PDF is rendered once per session
const previewCache = new Map();
const inflightCache = new Map();

// Smooth concurrency limit so we render quickly without freezing the UI
const MAX_CONCURRENT = 4;
let activeJobs = 0;
const queue = [];

function runNext() {
  if (activeJobs >= MAX_CONCURRENT || queue.length === 0) return;
  const task = queue.shift();
  activeJobs += 1;
  task().finally(() => {
    activeJobs -= 1;
    runNext();
  });
}

function encodeAssetPath(rawPath) {
  if (!rawPath) return '';
  return rawPath
    .split('/')
    .map((seg, i) => {
      if (i === 0 && seg === '') return '';
      try {
        return encodeURIComponent(decodeURIComponent(seg));
      } catch {
        return encodeURIComponent(seg);
      }
    })
    .join('/');
}

function renderPdfFirstPage(url, rawPath) {
  if (previewCache.has(url)) {
    return Promise.resolve(previewCache.get(url));
  }
  if (inflightCache.has(url)) {
    return inflightCache.get(url);
  }

  const promise = new Promise((resolve, reject) => {
    const execute = async () => {
      let loadingTask = null;
      let page = null;
      try {
        loadingTask = pdfjsLib.getDocument({
          url,
          withCredentials: false,
        });
        const pdf = await loadingTask.promise;
        page = await pdf.getPage(1);

        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = 720;
        const scale = Math.min(2.0, Math.max(0.85, targetWidth / baseViewport.width));
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d', { alpha: false });
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({ canvasContext: ctx, viewport }).promise;
        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);

        previewCache.set(url, dataUrl);
        resolve(dataUrl);
      } catch (err) {
        console.error('[PdfThumbnail] Failed to render PDF:', rawPath, err);
        reject(err);
      } finally {
        try {
          page?.cleanup();
        } catch {
          // ignore
        }
        try {
          await loadingTask?.destroy();
        } catch {
          // ignore
        }
        inflightCache.delete(url);
      }
    };

    queue.push(execute);
    runNext();
  });

  inflightCache.set(url, promise);
  return promise;
}

export default function PdfThumbnail({ fileUrl, alt, shouldLoad = true }) {
  const encodedUrl = fileUrl ? encodeAssetPath(fileUrl) : '';
  const [src, setSrc] = useState(() =>
    encodedUrl && previewCache.has(encodedUrl) ? previewCache.get(encodedUrl) : null
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!encodedUrl || !shouldLoad) return undefined;
    if (previewCache.has(encodedUrl)) {
      setSrc(previewCache.get(encodedUrl));
      setFailed(false);
      return undefined;
    }

    let cancelled = false;
    setFailed(false);

    renderPdfFirstPage(encodedUrl, fileUrl)
      .then((dataUrl) => {
        if (!cancelled) setSrc(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [encodedUrl, fileUrl, shouldLoad]);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0E0C0B] p-2.5">
      {src ? (
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="h-full w-full rounded-lg object-contain shadow-[0_6px_22px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : failed ? (
        <div className="flex flex-col items-center justify-center px-3 text-center">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FF8A4A]">
            Could not load preview
          </span>
          <span className="mt-1 truncate max-w-[200px] text-[10px] text-white/40">
            {fileUrl?.split('/').pop()}
          </span>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="h-full w-full animate-pulse rounded-lg bg-gradient-to-br from-white/[0.08] via-white/[0.04] to-transparent"
        />
      )}
    </div>
  );
}
