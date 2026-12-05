import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PERSONAL_MOMENTS, type PersonalMomentItem } from '../config/moments';
import type { Language, Translations } from '../config/i18n';
import { MomentMediaItem } from './MomentMediaItem';
import { usePerformanceMode } from '../utils/performance';

interface PersonalMomentsGalleryProps {
  items?: PersonalMomentItem[];
  language: Language;
  isCardFlipped: boolean;
  hasActivated: boolean;
  t: Translations['identity'];
  onDragActivityChange?: (didDrag: boolean) => void;
}

interface TrackSlide {
  key: string;
  item: PersonalMomentItem;
  realIndex: number;
}

export const PersonalMomentsGallery = memo(function PersonalMomentsGallery({
  items = PERSONAL_MOMENTS,
  language,
  isCardFlipped,
  hasActivated,
  t,
  onDragActivityChange,
}: PersonalMomentsGalleryProps) {
  const total = items.length;
  const hasLoop = total > 1;

  // trackIndex uses cloned boundary slides when total > 1:
  // [0: clone(last), 1..total: real slides, total+1: clone(first)]
  const [trackIndex, setTrackIndex] = useState(() => (hasLoop ? 1 : 0));
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [disableSnapAnim, setDisableSnapAnim] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const snapTimerRef = useRef<number>(0);
  const snapFrameRef = useRef<number>(0);
  const trackIndexRef = useRef(trackIndex);
  trackIndexRef.current = trackIndex;

  const pointerStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    axis: 'pending' | 'horizontal' | 'vertical';
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    axis: 'pending',
  });

  const { isLiteMode, prefersReduced } = usePerformanceMode();
  const reducedMotion = prefersReduced || isLiteMode;

  const trackSlides = useMemo<TrackSlide[]>(() => {
    if (total === 0) return [];
    if (!hasLoop) {
      return [{ key: items[0].id, item: items[0], realIndex: 0 }];
    }
    return [
      { key: `clone-last-${items[total - 1].id}`, item: items[total - 1], realIndex: total - 1 },
      ...items.map((item, idx) => ({
        key: item.id,
        item,
        realIndex: idx,
      })),
      { key: `clone-first-${items[0].id}`, item: items[0], realIndex: 0 },
    ];
  }, [hasLoop, items, total]);

  const clearSnapTimers = useCallback(() => {
    window.clearTimeout(snapTimerRef.current);
    window.cancelAnimationFrame(snapFrameRef.current);
  }, []);

  useEffect(() => {
    return clearSnapTimers;
  }, [clearSnapTimers]);

  // Reset trackIndex cleanly if config length changes dynamically
  useEffect(() => {
    clearSnapTimers();
    setDisableSnapAnim(true);
    setTrackIndex(total > 1 ? 1 : 0);
    snapFrameRef.current = window.requestAnimationFrame(() => {
      setDisableSnapAnim(false);
    });
  }, [clearSnapTimers, total]);

  const snapSeamIfNeeded = useCallback(
    (currentIdx: number) => {
      if (!hasLoop) return false;
      if (currentIdx !== 0 && currentIdx !== total + 1) return false;

      clearSnapTimers();
      const targetRealTrack = currentIdx === 0 ? total : 1;
      setDisableSnapAnim(true);
      setTrackIndex(targetRealTrack);
      snapFrameRef.current = window.requestAnimationFrame(() => {
        snapFrameRef.current = window.requestAnimationFrame(() => {
          setDisableSnapAnim(false);
        });
      });
      return true;
    },
    [clearSnapTimers, hasLoop, total]
  );

  const moveBy = useCallback(
    (delta: 1 | -1) => {
      if (!hasLoop) return;
      clearSnapTimers();

      const current = trackIndexRef.current;
      // If currently resting on a boundary clone mid-transition, normalize first
      const normalizedCurrent =
        current === 0 ? total : current === total + 1 ? 1 : current;

      if (reducedMotion) {
        const nextReal =
          normalizedCurrent + delta === 0
            ? total
            : normalizedCurrent + delta === total + 1
            ? 1
            : normalizedCurrent + delta;
        setTrackIndex(nextReal);
        return;
      }

      if (normalizedCurrent !== current) {
        setDisableSnapAnim(true);
        setTrackIndex(normalizedCurrent);
      }

      const next = Math.min(Math.max(normalizedCurrent + delta, 0), total + 1);
      setDisableSnapAnim(false);
      setTrackIndex(next);

      if (next === 0 || next === total + 1) {
        snapTimerRef.current = window.setTimeout(() => {
          snapSeamIfNeeded(next);
        }, 380);
      }
    },
    [clearSnapTimers, hasLoop, reducedMotion, snapSeamIfNeeded, total]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!hasLoop || !isCardFlipped) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, video, [data-no-flip="true"]')) return;

      clearSnapTimers();
      // If user starts a rapid swipe while positioned on a clone boundary, snap invisibly first
      const current = trackIndexRef.current;
      if (current === 0 || current === total + 1) {
        setDisableSnapAnim(true);
        setTrackIndex(current === 0 ? total : 1);
      } else {
        setDisableSnapAnim(false);
      }

      pointerStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        axis: 'pending',
      };
      onDragActivityChange?.(false);
    },
    [clearSnapTimers, hasLoop, isCardFlipped, onDragActivityChange, total]
  );

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerStateRef.current;
    if (!state.active || state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (state.axis === 'pending') {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        state.axis = 'vertical';
        state.active = false;
        return;
      }
      state.axis = 'horizontal';
      setIsDragging(true);
      onDragActivityChange?.(true);
      try {
        stageRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore pointer capture errors on synthetic events
      }
    }

    if (state.axis === 'horizontal') {
      // Clamp single drag distance to 1 slide width for clean continuous loop feel
      const width = stageRef.current?.clientWidth || 310;
      const clamped = Math.max(-width, Math.min(width, dx));
      setDragOffset(clamped);
    }
  }, [onDragActivityChange]);

  const finishDrag = useCallback(
    (dx: number, wasHorizontal: boolean) => {
      setDragOffset(0);
      setIsDragging(false);
      setDisableSnapAnim(false);

      if (wasHorizontal && hasLoop) {
        const width = stageRef.current?.clientWidth || 280;
        const threshold = Math.min(54, width * 0.18);
        if (dx <= -threshold) {
          moveBy(1);
        } else if (dx >= threshold) {
          moveBy(-1);
        }
      }

      pointerStateRef.current = {
        active: false,
        pointerId: -1,
        startX: 0,
        startY: 0,
        axis: 'pending',
      };
    },
    [hasLoop, moveBy]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const state = pointerStateRef.current;
      if (!state.active || state.pointerId !== e.pointerId) return;
      const dx = e.clientX - state.startX;
      const wasHorizontal = state.axis === 'horizontal';
      try {
        if (stageRef.current?.hasPointerCapture(e.pointerId)) {
          stageRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
      finishDrag(dx, wasHorizontal);
    },
    [finishDrag]
  );

  const handlePointerCancel = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const state = pointerStateRef.current;
      if (!state.active || state.pointerId !== e.pointerId) return;
      finishDrag(0, state.axis === 'horizontal');
    },
    [finishDrag]
  );

  const handleTrackTransitionEnd = useCallback(
    (e: React.TransitionEvent<HTMLDivElement>) => {
      if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
      snapSeamIfNeeded(trackIndexRef.current);
    },
    [snapSeamIfNeeded]
  );

  const handleGalleryKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!isCardFlipped || !hasLoop) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        moveBy(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        moveBy(-1);
      }
    },
    [hasLoop, isCardFlipped, moveBy]
  );

  const activeRealIndex = !hasLoop
    ? 0
    : trackIndex === 0
    ? total - 1
    : trackIndex === total + 1
    ? 0
    : trackIndex - 1;

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      {/* Top Header */}
      <div className="min-w-0">
        <h2 className="font-display text-[13px] font-extrabold tracking-[0.11em] text-white whitespace-nowrap sm:text-sm sm:tracking-[0.13em]">
          {t.momentsHeading}
        </h2>
        <p className="mt-0.5 text-[11px] text-[#5B95B5]">{t.swipeHint}</p>
      </div>

      {/* Infinite-Loop Swipe/Drag Media Viewport (no arrow buttons, no autoplay) */}
      <div className="flex flex-1 flex-col items-center justify-center">
        {total === 0 ? (
          <div className="flex aspect-[4/5] w-full max-w-[320px] items-center justify-center rounded-2xl border border-[#5B95B5]/25 bg-[#0E1333]/80 p-6 text-center text-xs text-[#DED2D6]/70">
            {t.emptyGallery}
          </div>
        ) : (
          <div
            ref={stageRef}
            role="region"
            aria-roledescription="carousel"
            aria-label={t.momentsGalleryAria}
            tabIndex={isCardFlipped ? 0 : -1}
            onKeyDown={handleGalleryKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            style={{ touchAction: 'pan-y' }}
            className={`relative mx-auto aspect-[4/5] w-full max-w-[310px] overflow-hidden rounded-2xl border border-[#5B95B5]/28 bg-[#0E1333] shadow-[0_14px_34px_-14px_rgba(7,10,28,0.85)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5] ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div
              onTransitionEnd={handleTrackTransitionEnd}
              className="flex h-full w-full will-change-transform"
              style={{
                transform: `translate3d(calc(${-trackIndex * 100}% + ${dragOffset}px), 0, 0)`,
                transition:
                  isDragging || disableSnapAnim || reducedMotion
                    ? 'none'
                    : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {trackSlides.map((slide, slotIdx) => {
                const dist = Math.abs(slide.realIndex - activeRealIndex);
                const circularDist =
                  total > 1 ? Math.min(dist, total - dist) : dist;
                const shouldLoad = hasActivated && circularDist <= 1;

                return (
                  <div
                    key={slide.key}
                    aria-hidden={slotIdx !== trackIndex}
                    className="h-full w-full shrink-0"
                  >
                    <MomentMediaItem
                      item={slide.item}
                      language={language}
                      isActive={slotIdx === trackIndex}
                      isCardFlipped={isCardFlipped}
                      shouldLoad={shouldLoad}
                      t={t}
                      reducedMotion={reducedMotion}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Small non-button pagination indicator */}
        {total > 1 && (
          <div
            aria-hidden="true"
            className="mt-3 flex max-w-full items-center justify-center gap-1.5"
          >
            {items.map((item, idx) => {
              const isCurrent = idx === activeRealIndex;
              return (
                <span
                  key={item.id}
                  className={`block h-1.5 rounded-full transition-all duration-200 ${
                    isCurrent
                      ? 'w-5 bg-[#42D1E5] shadow-[0_0_8px_rgba(66,209,229,0.5)]'
                      : 'w-1.5 bg-[#5B95B5]/35'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});

export default PersonalMomentsGallery;
