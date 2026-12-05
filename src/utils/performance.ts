import { useSyncExternalStore } from 'react';

export type PerformanceMode = 'desktop' | 'mobile' | 'lite';

export interface PerformanceSnapshot {
  mode: PerformanceMode;
  isFinePointer: boolean;
  prefersReduced: boolean;
  isMobileMode: boolean;
  isLiteMode: boolean;
}

interface NetworkInfoLike {
  saveData?: boolean;
  effectiveType?: string;
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: NetworkInfoLike;
}

const listeners = new Set<() => void>();
let downgradedByWatchdog = false;
let initialized = false;
let currentSnapshot: PerformanceSnapshot = {
  mode: 'mobile',
  isFinePointer: false,
  prefersReduced: false,
  isMobileMode: true,
  isLiteMode: false,
};

function computeSnapshot(): PerformanceSnapshot {
  if (typeof window === 'undefined') {
    return currentSnapshot;
  }

  const nav = navigator as NavigatorWithHints;
  const prefersReduced =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isFinePointer =
    window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
  const isNarrowViewport = window.innerWidth < 768;
  const saveData = Boolean(nav.connection?.saveData);
  const effectiveType = nav.connection?.effectiveType;
  const slowNetwork = effectiveType === '2g' || effectiveType === 'slow-2g';
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 4;
  const memory = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 4;
  const isLowEndHardware = cores <= 2 || memory <= 2;

  let mode: PerformanceMode;
  if (prefersReduced || saveData || slowNetwork || isLowEndHardware) {
    mode = 'lite';
  } else if (!isFinePointer || isNarrowViewport) {
    mode = downgradedByWatchdog ? 'lite' : 'mobile';
  } else {
    mode = downgradedByWatchdog ? 'mobile' : 'desktop';
  }

  return {
    mode,
    isFinePointer,
    prefersReduced,
    isMobileMode: mode !== 'desktop',
    isLiteMode: mode === 'lite',
  };
}

function syncDocumentAttribute(mode: PerformanceMode) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.perf = mode;
  }
}

function notify() {
  const next = computeSnapshot();
  if (
    next.mode !== currentSnapshot.mode ||
    next.isFinePointer !== currentSnapshot.isFinePointer ||
    next.prefersReduced !== currentSnapshot.prefersReduced
  ) {
    currentSnapshot = next;
    syncDocumentAttribute(next.mode);
    listeners.forEach((cb) => cb());
  }
}

function startWatchdog() {
  if (typeof window === 'undefined' || downgradedByWatchdog) return;
  if (currentSnapshot.mode === 'lite') return;

  // Brief 1.2s post-hydration frame health check — stops completely once finished.
  let frames = 0;
  let slowFrames = 0;
  let last = performance.now();
  const startedAt = last;

  const sample = (now: number) => {
    if (document.hidden) {
      last = now;
      if (now - startedAt < 1800) {
        window.requestAnimationFrame(sample);
      }
      return;
    }

    const dt = now - last;
    last = now;
    // Ignore the very first rAF callback delta and focus on real frame drops (>45ms ~ <22fps)
    if (frames > 2 && dt > 45) {
      slowFrames++;
    }
    frames++;

    if (slowFrames >= 8 && frames >= 12) {
      downgradedByWatchdog = true;
      notify();
      return;
    }

    if (now - startedAt < 1200 && frames < 50) {
      window.requestAnimationFrame(sample);
    }
  };

  window.setTimeout(() => {
    window.requestAnimationFrame(sample);
  }, 400);
}

function ensureInitialized() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  currentSnapshot = computeSnapshot();
  syncDocumentAttribute(currentSnapshot.mode);

  const reducedMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const pointerMq = window.matchMedia?.('(hover: hover) and (pointer: fine)');

  reducedMq?.addEventListener('change', notify);
  pointerMq?.addEventListener('change', notify);

  let resizeTimer = 0;
  window.addEventListener(
    'resize',
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(notify, 150);
    },
    { passive: true }
  );

  startWatchdog();
}

function subscribe(listener: () => void) {
  ensureInitialized();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): PerformanceSnapshot {
  ensureInitialized();
  return currentSnapshot;
}

const SERVER_SNAPSHOT: PerformanceSnapshot = {
  mode: 'mobile',
  isFinePointer: false,
  prefersReduced: false,
  isMobileMode: true,
  isLiteMode: false,
};

export function usePerformanceMode(): PerformanceSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT);
}
