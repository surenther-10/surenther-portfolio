import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  X,
  Calendar,
  Building2,
  ShieldCheck,
  Loader2,
  AlertCircle,
  ZoomIn,
  ZoomOut,
  Maximize2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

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

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.6;
const ZOOM_STEP = 0.25;

export default function CertificateModal({ certificate, onClose }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const pdfDocRef = useRef(null);
  const loadingTaskRef = useRef(null);
  const renderIdRef = useRef(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [fitTick, setFitTick] = useState(0);

  const rawFileUrl = certificate?.fileUrl || '';
  const hasFile = Boolean(rawFileUrl);
  const hasVerify = Boolean(certificate?.verifyUrl);
  const encodedFileUrl = hasFile ? encodeAssetPath(rawFileUrl) : '';
  const isPdf = hasFile && /\.pdf(\?.*)?$/i.test(rawFileUrl);
  const fileIsImage =
    hasFile && /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(rawFileUrl);
  const previewImageSrc = fileIsImage ? encodedFileUrl : certificate?.image;

  // Lock background scrolling safely and ALWAYS restore on close/unmount
  useEffect(() => {
    if (!certificate) return undefined;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && numPages > 1) {
        setPageNum((p) => Math.min(numPages, p + 1));
      } else if (e.key === 'ArrowLeft' && numPages > 1) {
        setPageNum((p) => Math.max(1, p - 1));
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [certificate, onClose, numPages]);

  // Load PDF document via PDF.js (matches exact working PdfThumbnail.jsx pipeline)
  useEffect(() => {
    if (!certificate || !isPdf || !encodedFileUrl) {
      setLoading(false);
      setError(false);
      setErrorMsg('');
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    setError(false);
    setErrorMsg('');
    setPageNum(1);
    setNumPages(1);
    setZoom(1);

    const task = pdfjsLib.getDocument({
      url: encodedFileUrl,
      withCredentials: false,
    });
    loadingTaskRef.current = task;

    task.promise
      .then((doc) => {
        if (cancelled) {
          task.destroy().catch(() => {});
          return;
        }
        pdfDocRef.current = doc;
        setNumPages(doc.numPages);
        setLoading(false);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('[CertificateModal] Failed to load PDF:', rawFileUrl, err);
          setErrorMsg(err?.message || 'Unknown PDF loading error');
          setError(true);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      renderIdRef.current += 1;
      pdfDocRef.current = null;
      if (loadingTaskRef.current) {
        try {
          loadingTaskRef.current.destroy().catch(() => {});
        } catch {
          // ignore
        }
        loadingTaskRef.current = null;
      }
    };
  }, [certificate, isPdf, encodedFileUrl, rawFileUrl]);

  // Render onto an isolated offscreen canvas first, then blit atomically onto the visible canvas.
  // Eliminates "Cannot use the same canvas during multiple render() operations" under StrictMode/resize/zoom.
  const renderPage = useCallback(async () => {
    const doc = pdfDocRef.current;
    const targetCanvas = canvasRef.current;
    const stage = stageRef.current;
    if (!doc || !targetCanvas || !stage) return;

    const myId = (renderIdRef.current += 1);
    let page = null;

    try {
      page = await doc.getPage(pageNum);
      if (renderIdRef.current !== myId) return;

      const baseViewport = page.getViewport({ scale: 1 });
      const padX = 28;
      const padY = 28;
      const availW = Math.max(200, stage.clientWidth - padX);
      const availH = Math.max(200, stage.clientHeight - padY);

      const fitScale = Math.min(availW / baseViewport.width, availH / baseViewport.height);
      const finalScale = Math.max(0.1, fitScale * zoom);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: finalScale * dpr });

      const offscreen = document.createElement('canvas');
      offscreen.width = Math.max(1, Math.round(viewport.width));
      offscreen.height = Math.max(1, Math.round(viewport.height));
      const offCtx = offscreen.getContext('2d', { alpha: false });
      offCtx.fillStyle = '#FFFFFF';
      offCtx.fillRect(0, 0, offscreen.width, offscreen.height);

      await page.render({ canvasContext: offCtx, viewport }).promise;
      if (renderIdRef.current !== myId) return;

      // Atomic blit onto visible canvas
      const liveCanvas = canvasRef.current;
      if (!liveCanvas) return;
      liveCanvas.width = offscreen.width;
      liveCanvas.height = offscreen.height;
      liveCanvas.style.width = `${Math.round(offscreen.width / dpr)}px`;
      liveCanvas.style.height = `${Math.round(offscreen.height / dpr)}px`;
      const liveCtx = liveCanvas.getContext('2d', { alpha: false });
      liveCtx.drawImage(offscreen, 0, 0);
    } catch (err) {
      if (renderIdRef.current === myId && err?.name !== 'RenderingCancelledException') {
        console.error('[CertificateModal] Failed to render page:', rawFileUrl, err);
        setErrorMsg(err?.message || 'PDF rendering failed');
        setError(true);
      }
    } finally {
      try {
        page?.cleanup();
      } catch {
        // ignore
      }
    }
  }, [pageNum, zoom, rawFileUrl]);

  useEffect(() => {
    if (loading || error || !isPdf) return undefined;

    const rafId = requestAnimationFrame(() => {
      renderPage();
    });

    const stage = stageRef.current;
    let resizeTimer = 0;
    let ro;
    if (stage && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => renderPage(), 90);
      });
      ro.observe(stage);
    }

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => renderPage(), 90);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [loading, error, isPdf, renderPage, fitTick]);

  const handleFit = () => {
    setZoom(1);
    setFitTick((t) => t + 1);
    if (stageRef.current) {
      stageRef.current.scrollTo({ top: 0, left: 0 });
    }
  };

  if (!certificate) return null;

  const zoomPercent = Math.round(zoom * 100);

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-5 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
    >
      {/* Solid dark backdrop — unmounts instantly on close */}
      <div className="absolute inset-0 bg-black/88" onClick={onClose} />

      {/* Centered Fixed-Height Responsive Read-Only Modal */}
      <div className="relative z-10 flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/[0.14] bg-[#0B0A09] shadow-[0_40px_120px_rgba(0,0,0,0.95),0_0_40px_rgba(143, 0, 255, 0.1)] sm:rounded-3xl">
        {/* 1. Fixed Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#100E0D] px-4 py-3 sm:px-6 sm:py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-block rounded-full border border-[#8F00FF]/35 bg-[#8F00FF]/[0.1] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F04CFF]">
                {certificate.category}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
                Read-Only
              </span>
            </div>
            <h3
              id="cert-modal-title"
              className="mt-1 truncate font-display text-base font-semibold tracking-tight text-white sm:text-lg"
            >
              {certificate.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white transition hover:border-[#8F00FF]/65 hover:bg-[#8F00FF]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8F00FF]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 2. Essential Read-Only Toolbar (Zoom Out, %, Zoom In, Fit, Page Nav) */}
        {isPdf && !error && (
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#120F16] px-4 py-2 sm:px-6">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))))}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.03] text-white/85 transition hover:border-[#8F00FF]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ZoomOut className="h-4 w-4" />
              </button>

              <span className="min-w-[46px] text-center font-mono text-[11px] text-[#E8E2DC]">
                {zoomPercent}%
              </span>

              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))))}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.03] text-white/85 transition hover:border-[#8F00FF]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ZoomIn className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleFit}
                aria-label="Fit certificate to screen"
                className="ml-1 inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#8F00FF]/35 bg-[#8F00FF]/10 px-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#E599FF] transition hover:border-[#8F00FF]/65 hover:bg-[#8F00FF]/20 hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Fit</span>
              </button>
            </div>

            {numPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPageNum((p) => Math.max(1, p - 1))}
                  disabled={pageNum <= 1}
                  aria-label="Previous page"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.03] text-white/85 transition hover:border-[#8F00FF]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[54px] text-center font-mono text-[11px] text-[#E8E2DC]">
                  {pageNum} / {numPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPageNum((p) => Math.min(numPages, p + 1))}
                  disabled={pageNum >= numPages}
                  aria-label="Next page"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.03] text-white/85 transition hover:border-[#8F00FF]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. Dynamic Flexible Viewing Stage */}
        <div
          ref={stageRef}
          className="relative flex min-h-0 flex-1 overflow-auto bg-[#050505] p-3.5"
        >
          {isPdf ? (
            <>
              <canvas
                ref={canvasRef}
                aria-label={`${certificate.title} — Page ${pageNum} of ${numPages}`}
                className={`m-auto block shrink-0 select-none rounded-lg shadow-[0_18px_50px_rgba(0,0,0,0.65)] ${
                  loading || error ? 'hidden' : ''
                }`}
              />
              {loading && (
                <div className="m-auto flex flex-col items-center justify-center gap-2.5">
                  <Loader2 className="h-6 w-6 animate-spin text-[#FF00F5]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60">
                    Rendering Certificate…
                  </span>
                </div>
              )}
              {error && (
                <div className="m-auto flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <AlertCircle className="h-8 w-8 text-[#FF00F5]" />
                  <p className="font-display text-base font-medium text-white">
                    Unable to render certificate preview
                  </p>
                  <p className="max-w-sm text-xs text-[#A8A098]">
                    File: {rawFileUrl.split('/').pop()}
                    {errorMsg ? ` — ${errorMsg}` : ''}
                  </p>
                </div>
              )}
            </>
          ) : previewImageSrc ? (
            <img
              src={previewImageSrc}
              alt={`${certificate.title} certificate`}
              className="m-auto max-h-full max-w-full rounded-lg object-contain shadow-2xl"
            />
          ) : null}
        </div>

        {/* 4. Compact Fixed Footer Metadata & Credential Verification */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#100E0D] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#C8C1B8]">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-[#FF00F5]" />
              <span>{certificate.issuer}</span>
            </span>
            {certificate.date && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#E599FF]" />
                <span>{certificate.date}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {hasVerify && (
              <a
                href={certificate.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#8F00FF]/45 bg-[#8F00FF]/12 px-4 py-1.5 text-xs font-medium text-[#FFF3E6] transition hover:border-[#8F00FF]/75 hover:bg-[#8F00FF]/22"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Verify Credential</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-[#D8D1C9] transition hover:border-white/30 hover:text-white"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
