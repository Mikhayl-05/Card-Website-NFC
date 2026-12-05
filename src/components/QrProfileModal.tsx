import React, { useEffect, useMemo, useRef, useState, useCallback, memo } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { Check, Download, Maximize2, Minimize2, Share2, X } from 'lucide-react';
import type { ProfileConfig } from '../config/profile';
import type { Translations } from '../config/i18n';
import { generateQrMatrix } from '../utils/qrcode';
import { usePerformanceMode } from '../utils/performance';

interface QrProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile: ProfileConfig;
  t: Translations;
}

export const QrProfileModal = memo(function QrProfileModal({
  open,
  onClose,
  profile,
  t,
}: QrProfileModalProps) {
  const [enlarged, setEnlarged] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const downloadTimerRef = useRef<number>(0);
  const copyTimerRef = useRef<number>(0);
  const { isMobileMode, isLiteMode, prefersReduced } = usePerformanceMode();

  const qr = useMemo(() => generateQrMatrix(profile.cardUrl), [profile.cardUrl]);

  // Build compact single SVG path for all dark modules (ultra-fast render, crisp edges)
  const svgPath = useMemo(() => {
    const parts: string[] = [];
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (qr.modules[y][x]) {
          parts.push(`M${x},${y}h1v1h-1z`);
        }
      }
    }
    return parts.join('');
  }, [qr]);

  useEffect(() => {
    return () => {
      window.clearTimeout(downloadTimerRef.current);
      window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setEnlarged(false);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open, onClose]);

  const handleToggleEnlarge = useCallback(() => {
    setEnlarged((prev) => !prev);
  }, []);

  const handleDownloadPng = useCallback(() => {
    const size = 1024;
    const quietModules = 4;
    const totalModules = qr.size + quietModules * 2;
    const qrArea = 880;
    const modulePx = Math.floor(qrArea / totalModules);
    const actualQrSize = modulePx * totalModules;
    const offsetX = Math.floor((size - actualQrSize) / 2);
    const offsetY = 56;

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pure white high-contrast background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    // High-contrast deep navy modules
    ctx.fillStyle = '#0B1028';
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (qr.modules[y][x]) {
          ctx.fillRect(
            offsetX + (x + quietModules) * modulePx,
            offsetY + (y + quietModules) * modulePx,
            modulePx,
            modulePx
          );
        }
      }
    }

    // Subtle domain label below quiet zone
    ctx.fillStyle = '#191F4C';
    ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(profile.cardDomain, size / 2, offsetY + actualQrSize + 44);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mikhayl-card-qr.png';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);

      setDownloaded(true);
      window.clearTimeout(downloadTimerRef.current);
      downloadTimerRef.current = window.setTimeout(() => setDownloaded(false), 2200);
    }, 'image/png');
  }, [profile.cardDomain, qr]);

  const handleShare = useCallback(async () => {
    const shareUrl = profile.cardUrl;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${profile.displayName} — ${profile.brandName}`,
          text: t.header.shareText(profile.displayName),
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  }, [profile.brandName, profile.cardUrl, profile.displayName, t.header]);

  const disableMotion = prefersReduced || isLiteMode;
  const viewBoxSize = qr.size + 8; // 4-module quiet zone on every side

  return (
    <AnimatePresence>
      {open && (
        <m.div
          role="dialog"
          aria-modal="true"
          aria-label={t.qrModal.dialogAria}
          initial={disableMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={disableMotion ? undefined : { opacity: 0 }}
          transition={{ duration: isMobileMode ? 0.18 : 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080B20]/75 p-3 sm:p-5 backdrop-blur-sm"
        >
          <m.div
            initial={disableMotion ? false : { opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={disableMotion ? undefined : { opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: isMobileMode ? 0.2 : 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`glass-surface relative w-full ${
              enlarged ? 'max-w-md' : 'max-w-sm'
            } max-h-[92dvh] overflow-y-auto rounded-3xl border border-[#42D1E5]/35 p-5 sm:p-6 transition-[max-width] duration-200`}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#42D1E5]">
                  {profile.brandName}
                </span>
                <h2 className="mt-0.5 font-display text-xl font-bold text-white sm:text-2xl">
                  {t.qrModal.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#DED2D6]/75">
                  {t.qrModal.subtitle}
                </p>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label={t.qrModal.closeAria}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#5B95B5]/25 bg-[#191F4C]/70 text-[#DED2D6] transition-colors duration-150 hover:border-[#42D1E5]/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* High-Contrast Scannable QR Container */}
            <div className="mt-5 flex flex-col items-center">
              <div
                className={`rounded-2xl border border-[#42D1E5]/40 bg-white p-3 shadow-[0_16px_38px_-12px_rgba(66,209,229,0.38)] transition-all duration-200 ${
                  enlarged
                    ? 'w-[min(76vw,300px)] sm:w-[310px]'
                    : 'w-[min(60vw,216px)] sm:w-[228px]'
                }`}
              >
                <svg
                  viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                  role="img"
                  aria-label={t.qrModal.qrAlt}
                  shapeRendering="crispEdges"
                  className="block h-auto w-full"
                >
                  <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
                  <path
                    d={svgPath}
                    transform="translate(4, 4)"
                    fill="#0B1028"
                  />
                </svg>
              </div>

              <p className="mt-3 rounded-full border border-[#5B95B5]/25 bg-[#0F1435]/60 px-3 py-1 text-xs font-medium tracking-wide text-[#42D1E5]">
                {profile.cardDomain}
              </p>
            </div>

            {/* Modal Actions */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={handleToggleEnlarge}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5B95B5]/30 bg-[#191F4C]/70 px-3 py-2 text-xs font-semibold text-[#DED2D6] transition-colors duration-150 hover:border-[#42D1E5]/55 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
              >
                {enlarged ? (
                  <Minimize2 className="h-3.5 w-3.5 text-[#42D1E5]" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5 text-[#42D1E5]" aria-hidden="true" />
                )}
                <span>{enlarged ? t.qrModal.shrink : t.qrModal.enlarge}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5B95B5]/30 bg-[#191F4C]/70 px-3 py-2 text-xs font-semibold text-[#DED2D6] transition-colors duration-150 hover:border-[#42D1E5]/55 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#42D1E5]" aria-hidden="true" />
                    <span className="text-[#42D1E5]">{t.qrModal.linkCopied}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5 text-[#5B95B5]" aria-hidden="true" />
                    <span>{t.qrModal.shareLink}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#42D1E5]/70 bg-gradient-to-r from-[#42D1E5] to-[#5B95B5] px-3 py-2 text-xs font-bold text-[#0F1435] transition-opacity duration-150 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
              >
                {downloaded ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.qrModal.pngSaved}</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.qrModal.downloadPng}</span>
                  </>
                )}
              </button>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
});

export default QrProfileModal;
