import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { X, ZoomIn, ZoomOut, Maximize2, Loader2, AlertCircle, Shield } from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

function isSafeHref(raw) {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  return /^(https?:\/\/|mailto:|tel:)/i.test(trimmed);
}

function PdfPageCanvas({ pdfDoc, pageNum, zoom, containerWidth }) {
  const canvasRef = useRef(null);
  const [links, setLinks] = useState([]);
  const [pageSize, setPageSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return undefined;

    let cancelled = false;
    let renderTask = null;

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNum);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const targetCssWidth = Math.max(260, Math.min(containerWidth - 32, 920)) * zoom;
        const cssScale = targetCssWidth / baseViewport.width;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const cssViewport = page.getViewport({ scale: cssScale });
        const renderViewport = page.getViewport({ scale: cssScale * dpr });

        const offscreen = document.createElement('canvas');
        offscreen.width = Math.round(renderViewport.width);
        offscreen.height = Math.round(renderViewport.height);
        const offCtx = offscreen.getContext('2d');

        renderTask = page.render({ canvasContext: offCtx, viewport: renderViewport });
        const [, annotations] = await Promise.all([
          renderTask.promise,
          page.getAnnotations({ intent: 'display' }),
        ]);
        if (cancelled) return;

        const cssW = Math.round(cssViewport.width);
        const cssH = Math.round(cssViewport.height);

        const display = canvasRef.current;
        if (!display) return;
        display.width = offscreen.width;
        display.height = offscreen.height;
        display.style.width = `${cssW}px`;
        display.style.height = `${cssH}px`;
        display.getContext('2d').drawImage(offscreen, 0, 0);

        // Build strictly read-only clickable Link annotation overlays aligned pixel-for-pixel
        const linkItems = [];
        annotations.forEach((annot, idx) => {
          if (annot.subtype !== 'Link' || !Array.isArray(annot.rect)) return;
          const url = annot.url || annot.unsafeUrl;
          if (!isSafeHref(url)) return;

          const rect = cssViewport.convertToViewportRectangle(annot.rect);
          const left = Math.min(rect[0], rect[2]);
          const top = Math.min(rect[1], rect[3]);
          const width = Math.abs(rect[2] - rect[0]);
          const height = Math.abs(rect[3] - rect[1]);
          if (width < 2 || height < 2) return;

          const isExternal = /^https?:\/\//i.test(url.trim());
          linkItems.push({
            key: `${pageNum}-${idx}`,
            href: url.trim(),
            isExternal,
            left,
            top,
            width,
            height,
          });
        });

        setPageSize({ w: cssW, h: cssH });
        setLinks(linkItems);
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error('Resume page render error:', err);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [pdfDoc, pageNum, zoom, containerWidth]);

  return (
    <div
      className="relative mx-auto overflow-hidden rounded-lg bg-white shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_32px_rgba(143,0,255,0.16)] select-none"
      style={pageSize.w > 0 ? { width: `${pageSize.w}px`, height: `${pageSize.h}px` } : undefined}
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas ref={canvasRef} className="block" />

      {/* Read-only PDF Link Annotation Layer */}
      {links.map((link) => (
        <a
          key={link.key}
          href={link.href}
          target={link.isExternal ? '_blank' : undefined}
          rel={link.isExternal ? 'noopener noreferrer' : undefined}
          aria-label={link.href}
          title={link.href}
          className="absolute block cursor-pointer rounded-[2px] transition-colors duration-150 hover:bg-[#8F00FF]/15 hover:outline hover:outline-1 hover:outline-[#8F00FF]/55"
          style={{
            left: `${link.left}px`,
            top: `${link.top}px`,
            width: `${link.width}px`,
            height: `${link.height}px`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Dedicated READ-ONLY Resume Viewer modal powered by PDF.js canvas rendering.
 * Zero Download, Print, Save, Annotation, or Editing controls.
 */
export default function ResumeViewerModal({ isOpen, onClose, pdfUrl = '/Surenther S resume.pdf' }) {
  const scrollAreaRef = useRef(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(1);
  const [containerWidth, setContainerWidth] = useState(860);

  const handleClose = useCallback(() => {
    onClose?.();
  }, [onClose]);

  // Lock body scroll & close on Escape while open
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 's')) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow || '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, handleClose]);

  // Measure scroll viewport width dynamically for crisp responsive fit
  useEffect(() => {
    if (!isOpen || !scrollAreaRef.current) return undefined;
    const el = scrollAreaRef.current;
    const update = () => setContainerWidth(Math.max(300, el.clientWidth));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen]);

  // Load PDF document via pdfjs-dist (safe loadingTask.destroy() cleanup for v5+)
  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;
    setLoading(true);
    setError('');
    setPdfDoc(null);
    setNumPages(0);
    setZoom(1);

    const loadingTask = pdfjsLib.getDocument({
      url: pdfUrl,
      isEvalSupported: false,
      disableAutoFetch: false,
    });

    loadingTask.promise
      .then((doc) => {
        if (cancelled) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Resume load failed:', err);
        setError('Unable to load resume preview right now.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
      try {
        loadingTask.destroy();
      } catch {
        // ignore
      }
    };
  }, [isOpen, pdfUrl]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Resume Viewer (Read-Only)"
      className="fixed inset-0 z-[120] flex flex-col bg-[#050505]/96 backdrop-blur-xl animate-modal-backdrop"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top Toolbar — Essential read-only controls ONLY (no Download / Print / Edit) */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] bg-[#100C16]/90 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#8F00FF]/40 bg-[#8F00FF]/15 text-[#D9A7FF]">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-semibold text-white sm:text-base">
              Surenther S — Resume
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D9A7FF]/80">
              Read-Only View{numPages > 0 ? ` · ${numPages} Page${numPages > 1 ? 's' : ''}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom Controls */}
          <div className="flex items-center gap-1 rounded-full border border-white/[0.12] bg-[#161616] px-2 py-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
              aria-label="Zoom out"
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-[#8F00FF]/25 hover:text-white"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center font-mono text-[11px] text-white/85">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))}
              aria-label="Zoom in"
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-[#8F00FF]/25 hover:text-white"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset zoom to fit"
              className="ml-0.5 flex h-7 items-center gap-1 rounded-full border border-white/[0.08] px-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#D9A7FF] transition hover:border-[#FF00F5]/60 hover:bg-[#8F00FF]/25 hover:text-white"
            >
              <Maximize2 className="h-3 w-3" />
              <span className="hidden sm:inline">Fit</span>
            </button>
          </div>

          {/* Clear Close Button */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close resume viewer"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.16] bg-[#161616] text-white transition hover:border-[#FF00F5]/70 hover:bg-[#8F00FF]/30"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Multi-Page Read-Only PDF Canvas Area */}
      <div
        ref={scrollAreaRef}
        className="flex-1 overflow-y-auto px-4 py-8 sm:px-6"
        style={{
          background:
            'radial-gradient(ellipse 68% 48% at 50% 18%, rgba(143, 0, 255, 0.12), transparent 72%), #050505',
        }}
      >
        {loading && (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-3 text-white/75">
            <Loader2 className="h-7 w-7 animate-spin text-[#FF00F5]" />
            <span className="font-mono text-xs uppercase tracking-[0.2em]">
              Loading Resume…
            </span>
          </div>
        )}

        {!loading && error && (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-3 text-center text-white/80">
            <AlertCircle className="h-8 w-8 text-[#FF00F5]" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && pdfDoc && (
          <div className="mx-auto flex flex-col items-center gap-6 pb-8">
            {Array.from({ length: numPages }, (_, idx) => (
              <PdfPageCanvas
                key={idx + 1}
                pdfDoc={pdfDoc}
                pageNum={idx + 1}
                zoom={zoom}
                containerWidth={containerWidth}
              />
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
