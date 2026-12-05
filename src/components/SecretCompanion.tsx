import React, { useCallback, useEffect, useMemo, useRef, useState, memo } from 'react';
import { CommentDeck, DRAGON_GAME_URL } from '../companion/comments';
import { KNIGHT_CONFIG } from '../companion/knightConfig';
import { drawSpriteMap } from '../companion/palette';
import {
  IDLE_FRAMES,
  INTRO_UNSHEATHE_FRAMES,
  JUMP_FRAMES,
  RUN_FRAMES,
  SPRITE_ANCHOR_X,
  SPRITE_COLS,
  SPRITE_ROWS,
  getPaletteForStyle,
  getSpriteForStyle,
} from '../companion/pixelSprites';
import type { CompanionAnimState, CompanionFacing } from '../companion/types';
import { usePerformanceMode } from '../utils/performance';

interface SecretCompanionProps {
  isModalOpen?: boolean;
}

interface SpeechState {
  text: string;
  isQuest: boolean;
}

const PIXEL_SCALE = 2;
const CANVAS_W = SPRITE_COLS * PIXEL_SCALE; // 96px (original scale=2)
const CANVAS_H = SPRITE_ROWS * PIXEL_SCALE; // 48px (hero body ~38px tall)
const CLICK_COOLDOWN_MS = 750;
const NORMAL_TALK_DURATION_MS = 4400;
const QUEST_TALK_DURATION_MS = 6800;
const REDIRECT_DELAY_MS = 580;
const JUMP_DURATION_MS = 340;
const JUMP_HEIGHT_PX = 13;
const WALK_SPEED_PX_PER_SEC = Math.round(KNIGHT_CONFIG.movement.groundRunSpeed * 0.28);
const IDLE_FRAME_DURATIONS_MS = [280, 220, 320, 240] as const;
const WALK_FRAME_DURATION_MS = 115;
const TALK_FRAME_DURATION_MS = 210;

// Pre-transform only the frames used by the companion (memoized via WeakMap)
const KNIGHT_IDLE_FRAMES = IDLE_FRAMES.map((f) => getSpriteForStyle(f, 'knight'));
const KNIGHT_WALK_FRAMES = RUN_FRAMES.map((f) => getSpriteForStyle(f, 'knight'));
const KNIGHT_JUMP_FRAMES = JUMP_FRAMES.map((f) => getSpriteForStyle(f, 'knight'));
const KNIGHT_TALK_FRAMES = [
  getSpriteForStyle(INTRO_UNSHEATHE_FRAMES[2], 'knight'),
  KNIGHT_IDLE_FRAMES[1],
  KNIGHT_IDLE_FRAMES[2],
  KNIGHT_IDLE_FRAMES[1],
];
const KNIGHT_PALETTE = getPaletteForStyle('knight');

function getSpriteOriginX(flipX: boolean): number {
  const anchorCol = flipX ? SPRITE_COLS - 1 - SPRITE_ANCHOR_X : SPRITE_ANCHOR_X;
  const centerCol = SPRITE_COLS / 2;
  return (centerCol - anchorCol) * PIXEL_SCALE;
}

export const SecretCompanion = memo(function SecretCompanion({
  isModalOpen = false,
}: SecretCompanionProps) {
  const { isMobileMode, isLiteMode, prefersReduced } = usePerformanceMode();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const commentDeckRef = useRef<CommentDeck | null>(null);
  if (!commentDeckRef.current) {
    commentDeckRef.current = new CommentDeck();
  }

  const [speechState, setSpeechState] = useState<SpeechState | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const lastClickAtRef = useRef(0);
  const talkTimerRef = useRef(0);
  const redirectTimerRef = useRef(0);
  const isRedirectingRef = useRef(false);
  const nextPatrolAtRef = useRef(0);

  const animRef = useRef<{
    state: CompanionAnimState;
    facing: CompanionFacing;
    posX: number;
    posY: number;
    targetX: number;
    frameIndex: number;
    frameElapsedMs: number;
    jumpElapsedMs: number;
    jumpThenTalk: boolean;
    lastDrawnKey: string;
  }>({
    state: 'idle',
    facing: 'left',
    posX: 0,
    posY: 0,
    targetX: 0,
    frameIndex: 0,
    frameElapsedMs: 0,
    jumpElapsedMs: 0,
    jumpThenTalk: false,
    lastDrawnKey: '',
  });

  const patrolRangePx = useMemo(() => (isMobileMode ? 24 : 52), [isMobileMode]);

  const drawFrame = useCallback(
    (grid: string[], facing: CompanionFacing, key: string) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (animRef.current.lastDrawnKey === key) return;
      animRef.current.lastDrawnKey = key;

      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      const flipX = facing === 'left';
      const originX = getSpriteOriginX(flipX);
      drawSpriteMap(ctx, grid, KNIGHT_PALETTE, originX, 0, PIXEL_SCALE, flipX);
    },
    []
  );

  const applyTransform = useCallback((x: number, y: number) => {
    const el = moverRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }, []);

  // Dismiss speech cleanly if a modal (e.g. QR Profile Modal) opens
  useEffect(() => {
    if (!isModalOpen) return;
    window.clearTimeout(talkTimerRef.current);
    setSpeechState(null);
    setIsSpeaking(false);
    if (animRef.current.state === 'talking' || animRef.current.state === 'jumping') {
      animRef.current.state = 'idle';
      animRef.current.posY = 0;
      animRef.current.jumpThenTalk = false;
      applyTransform(animRef.current.posX, 0);
    }
  }, [isModalOpen, applyTransform]);

  // Redraw static pose in reduced-motion mode when speech state toggles
  useEffect(() => {
    if (!prefersReduced) return;
    animRef.current.state = isSpeaking ? 'talking' : 'idle';
    animRef.current.posX = 0;
    animRef.current.posY = 0;
    animRef.current.facing = 'left';
    applyTransform(0, 0);
    const staticGrid = isSpeaking ? KNIGHT_TALK_FRAMES[0] : KNIGHT_IDLE_FRAMES[0];
    drawFrame(staticGrid, 'left', `reduced-${isSpeaking ? 'talk' : 'idle'}`);
  }, [prefersReduced, isSpeaking, applyTransform, drawFrame]);

  // Main lightweight animation & autonomous bottom-ledge patrol loop
  useEffect(() => {
    if (prefersReduced) return;

    let rafId = 0;
    let disposed = false;
    let lastTime = 0;
    let isTabVisible = !document.hidden;

    const scheduleNextPatrol = (now: number) => {
      nextPatrolAtRef.current = now + 5200 + Math.random() * 5800;
    };

    if (!nextPatrolAtRef.current) {
      scheduleNextPatrol(performance.now());
    }

    const renderCurrent = () => {
      const a = animRef.current;
      let grid: string[];
      let frameKey: string;

      switch (a.state) {
        case 'walking': {
          const idx = a.frameIndex % KNIGHT_WALK_FRAMES.length;
          grid = KNIGHT_WALK_FRAMES[idx];
          frameKey = `walk-${idx}-${a.facing}`;
          break;
        }
        case 'jumping': {
          const progress = Math.min(a.jumpElapsedMs / JUMP_DURATION_MS, 1);
          const idx = progress < 0.52 ? 0 : 1;
          grid = KNIGHT_JUMP_FRAMES[idx];
          frameKey = `jump-${idx}-${a.facing}`;
          break;
        }
        case 'talking': {
          const idx = a.frameIndex % KNIGHT_TALK_FRAMES.length;
          grid = KNIGHT_TALK_FRAMES[idx];
          frameKey = `talk-${idx}-${a.facing}`;
          break;
        }
        case 'idle':
        default: {
          const idx = a.frameIndex % KNIGHT_IDLE_FRAMES.length;
          grid = KNIGHT_IDLE_FRAMES[idx];
          frameKey = `idle-${idx}-${a.facing}`;
          break;
        }
      }

      drawFrame(grid, a.facing, frameKey);
      applyTransform(a.posX, a.posY);
    };

    renderCurrent();

    const tick = (now: number) => {
      if (disposed || !isTabVisible || isModalOpen) {
        rafId = 0;
        return;
      }

      if (!lastTime) lastTime = now;
      const dtMs = Math.min(now - lastTime, 50);
      lastTime = now;

      const a = animRef.current;

      if (a.state === 'jumping') {
        a.jumpElapsedMs += dtMs;
        const progress = Math.min(a.jumpElapsedMs / JUMP_DURATION_MS, 1);
        a.posY = -Math.sin(progress * Math.PI) * JUMP_HEIGHT_PX;

        if (progress >= 1) {
          a.posY = 0;
          a.jumpElapsedMs = 0;
          a.frameIndex = 0;
          a.frameElapsedMs = 0;

          if (a.jumpThenTalk) {
            a.jumpThenTalk = false;
            a.state = 'talking';
            a.facing = 'left';
          } else {
            a.state = 'idle';
            a.facing = 'left';
            scheduleNextPatrol(now);
          }
        }
      } else if (a.state === 'walking') {
        const dx = a.targetX - a.posX;
        const step = (WALK_SPEED_PX_PER_SEC * dtMs) / 1000;

        if (Math.abs(dx) <= step) {
          a.posX = a.targetX;
          a.frameIndex = 0;
          a.frameElapsedMs = 0;
          if (!isLiteMode && Math.random() < 0.25) {
            a.state = 'jumping';
            a.jumpElapsedMs = 0;
            a.jumpThenTalk = false;
            a.facing = 'left';
          } else {
            a.state = 'idle';
            a.facing = 'left';
            scheduleNextPatrol(now);
          }
        } else {
          a.posX += Math.sign(dx) * step;
          a.facing = dx < 0 ? 'left' : 'right';
          a.frameElapsedMs += dtMs;
          if (a.frameElapsedMs >= WALK_FRAME_DURATION_MS) {
            a.frameElapsedMs = 0;
            a.frameIndex = (a.frameIndex + 1) % KNIGHT_WALK_FRAMES.length;
          }
        }
      } else if (a.state === 'talking') {
        a.frameElapsedMs += dtMs;
        if (a.frameElapsedMs >= TALK_FRAME_DURATION_MS) {
          a.frameElapsedMs = 0;
          a.frameIndex = (a.frameIndex + 1) % KNIGHT_TALK_FRAMES.length;
        }
      } else {
        a.frameElapsedMs += dtMs;
        const currentDur =
          IDLE_FRAME_DURATIONS_MS[a.frameIndex % IDLE_FRAME_DURATIONS_MS.length];
        if (a.frameElapsedMs >= currentDur) {
          a.frameElapsedMs = 0;
          a.frameIndex = (a.frameIndex + 1) % KNIGHT_IDLE_FRAMES.length;
        }

        if (!isLiteMode && now >= nextPatrolAtRef.current) {
          const roll = Math.random();
          if (roll < 0.72) {
            const goingLeft = a.posX > -patrolRangePx * 0.5;
            a.targetX = goingLeft ? -patrolRangePx : 0;
            a.state = 'walking';
            a.frameIndex = 0;
            a.frameElapsedMs = 0;
          } else if (roll < 0.9) {
            a.facing = a.facing === 'left' ? 'right' : 'left';
            scheduleNextPatrol(now);
          } else {
            a.state = 'jumping';
            a.jumpElapsedMs = 0;
            a.jumpThenTalk = false;
          }
        }
      }

      renderCurrent();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!disposed && !rafId && isTabVisible && !isModalOpen) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [prefersReduced, isLiteMode, isModalOpen, patrolRangePx, drawFrame, applyTransform]);

  useEffect(() => {
    return () => {
      window.clearTimeout(talkTimerRef.current);
      window.clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const handleInteract = useCallback(() => {
    if (isRedirectingRef.current) return;

    const now = performance.now();
    if (now - lastClickAtRef.current < CLICK_COOLDOWN_MS) {
      return;
    }
    lastClickAtRef.current = now;

    const dialogue = commentDeckRef.current?.next() ?? {
      text: '',
      isQuest: false,
      shouldNavigate: false,
    };

    setSpeechState({ text: dialogue.text, isQuest: dialogue.isQuest });
    setIsSpeaking(true);

    const a = animRef.current;
    a.facing = 'left';
    a.frameIndex = 0;
    a.frameElapsedMs = 0;

    if (prefersReduced) {
      a.state = 'talking';
    } else {
      a.state = 'jumping';
      a.jumpElapsedMs = 0;
      a.jumpThenTalk = true;
    }

    window.clearTimeout(talkTimerRef.current);

    if (dialogue.shouldNavigate) {
      isRedirectingRef.current = true;
      redirectTimerRef.current = window.setTimeout(() => {
        window.location.assign(DRAGON_GAME_URL);
      }, REDIRECT_DELAY_MS);
      return;
    }

    const duration = dialogue.isQuest ? QUEST_TALK_DURATION_MS : NORMAL_TALK_DURATION_MS;
    talkTimerRef.current = window.setTimeout(() => {
      setSpeechState(null);
      setIsSpeaking(false);
      if (animRef.current.state === 'talking') {
        animRef.current.state = 'idle';
        animRef.current.frameIndex = 0;
        animRef.current.frameElapsedMs = 0;
      }
      nextPatrolAtRef.current = performance.now() + 4800;
    }, duration);
  }, [prefersReduced]);

  const borderColor = speechState?.isQuest ? '#fde047' : '#94a3b8';

  return (
    <aside
      aria-label={`${KNIGHT_CONFIG.preset.name} — Secret Companion`}
      className="pointer-events-none absolute bottom-full right-1 z-20 select-none sm:right-2"
    >
      <div ref={moverRef} className="relative flex flex-col items-end will-change-transform">
        {/* 16-bit Retro RPG Speech Bubble (non-blocking pointer-events-none) */}
        {speechState && !isModalOpen && (
          <div
            role="status"
            aria-live="polite"
            data-quest={speechState.isQuest ? 'true' : 'false'}
            className="retro-bubble-16bit pointer-events-none absolute bottom-full right-1 mb-3 w-max max-w-[min(78vw,252px)] sm:max-w-[282px] px-3 py-2 text-left"
          >
            <p
              className={`retro-text-shadow text-[12px] font-bold leading-none tracking-wide ${
                speechState.isQuest ? 'text-[#fde047]' : 'text-[#7dd3fc]'
              }`}
            >
              {KNIGHT_CONFIG.preset.name}
            </p>
            <p className="retro-text-shadow mt-1 text-[13.5px] font-normal leading-snug text-[#f8fafc] sm:text-[14px]">
              {speechState.text}
              <span
                aria-hidden="true"
                className={`retro-cursor-blink ml-1.5 inline-block text-[11px] ${
                  speechState.isQuest ? 'text-[#fde047]' : 'text-[#7dd3fc]'
                }`}
              >
                ▾
              </span>
            </p>

            {/* Pixel-exact 16-bit stepped bubble tail */}
            <svg
              width="14"
              height="8"
              viewBox="0 0 14 8"
              shapeRendering="crispEdges"
              aria-hidden="true"
              className="pointer-events-none absolute top-full right-5"
            >
              <rect x="0" y="0" width="2" height="2" fill={borderColor} />
              <rect x="2" y="0" width="10" height="2" fill="#0a0f28" />
              <rect x="12" y="0" width="2" height="2" fill={borderColor} />

              <rect x="0" y="2" width="2" height="2" fill="#050817" />
              <rect x="2" y="2" width="2" height="2" fill={borderColor} />
              <rect x="4" y="2" width="6" height="2" fill="#0a0f28" />
              <rect x="10" y="2" width="2" height="2" fill={borderColor} />
              <rect x="12" y="2" width="2" height="2" fill="#050817" />

              <rect x="2" y="4" width="2" height="2" fill="#050817" />
              <rect x="4" y="4" width="6" height="2" fill={borderColor} />
              <rect x="10" y="4" width="2" height="2" fill="#050817" />

              <rect x="4" y="6" width="6" height="2" fill="#050817" />
            </svg>
          </div>
        )}

        {/* Interactive Hitbox centered around the Steel Knight */}
        <button
          type="button"
          onClick={handleInteract}
          aria-label={`Sapa ${KNIGHT_CONFIG.preset.name}`}
          title={`${KNIGHT_CONFIG.preset.name} (${KNIGHT_CONFIG.preset.title})`}
          className="pointer-events-auto group relative flex h-[48px] w-[72px] cursor-pointer items-end justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
        >
          {/* Subtle grounded shadow right on top of the footer ledge */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[1px] left-1/2 h-[3px] w-[30px] -translate-x-1/2 rounded-full bg-[#06091A]/70 transition-transform duration-150 group-hover:scale-x-110"
          />

          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            aria-hidden="true"
            className="pixel-sprite pointer-events-none block h-[48px] w-[96px] shrink-0"
          />
        </button>
      </div>
    </aside>
  );
});

export default SecretCompanion;
