import React, { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ImageOff, Loader2, Pause, Play, VideoOff } from 'lucide-react';
import type { PersonalMomentItem } from '../config/moments';
import type { Language, Translations } from '../config/i18n';

interface MomentMediaItemProps {
  item: PersonalMomentItem;
  language: Language;
  isActive: boolean;
  isCardFlipped: boolean;
  shouldLoad: boolean;
  t: Translations['identity'];
  reducedMotion: boolean;
}

type MediaLoadStatus = 'loading' | 'ready' | 'error';

export const MomentMediaItem = memo(function MomentMediaItem({
  item,
  language,
  isActive,
  isCardFlipped,
  shouldLoad,
  t,
  reducedMotion,
}: MomentMediaItemProps) {
  const [status, setStatus] = useState<MediaLoadStatus>('loading');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [playbackActivated, setPlaybackActivated] = useState(false);

  const imgRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const altText = item.alt[language];
  const hasPoster = item.type === 'video' && Boolean(item.poster);

  // Reset independent status if item source changes
  useEffect(() => {
    setStatus('loading');
    setIsPlaying(false);
    setIsVideoLoading(false);
    setPlaybackActivated(false);
  }, [item.id, item.src, item.poster]);

  // Handle cached images that may complete synchronously before React attaches onLoad
  useLayoutEffect(() => {
    if (!shouldLoad) return;
    if (item.type === 'image' || hasPoster) {
      const img = imgRef.current;
      if (img && img.complete) {
        if (img.naturalWidth > 0) {
          setStatus('ready');
        } else {
          setStatus('error');
        }
      }
    }
  }, [hasPoster, item.type, shouldLoad]);

  // Auto-pause video whenever card flips back to front OR user swipes to another slide
  useEffect(() => {
    if (item.type !== 'video') return;
    if (!isCardFlipped || !isActive) {
      const video = videoRef.current;
      if (video && !video.paused) {
        video.pause();
      }
      setIsPlaying(false);
      setIsVideoLoading(false);
    }
  }, [isActive, isCardFlipped, item.type]);

  const handleImageLoad = useCallback(() => {
    setStatus('ready');
  }, []);

  const handleMediaError = useCallback(() => {
    setStatus('error');
    setIsPlaying(false);
    setIsVideoLoading(false);
  }, []);

  const handleVideoToggle = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (item.type !== 'video' || status === 'error') return;

      if (!playbackActivated) {
        setPlaybackActivated(true);
      }

      // Wait a microtask if video element is just mounting with preload change
      requestAnimationFrame(async () => {
        const video = videoRef.current;
        if (!video) return;

        if (video.paused || video.ended) {
          setIsVideoLoading(true);
          try {
            await video.play();
          } catch {
            setIsVideoLoading(false);
          }
        } else {
          video.pause();
        }
      });
    },
    [item.type, playbackActivated, status]
  );

  const handleVideoLoadedData = useCallback(() => {
    if (!hasPoster) {
      setStatus('ready');
    }
    setIsVideoLoading(false);
  }, [hasPoster]);

  const handleVideoWaiting = useCallback(() => {
    if (playbackActivated) {
      setIsVideoLoading(true);
    }
  }, [playbackActivated]);

  const handleVideoPlaying = useCallback(() => {
    setStatus('ready');
    setIsPlaying(true);
    setIsVideoLoading(false);
  }, []);

  const handleVideoPause = useCallback(() => {
    setIsPlaying(false);
    setIsVideoLoading(false);
  }, []);

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-[#0E1333]">
      {/* Skeleton Shimmer (strictly tied to real browser loading status) */}
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className={`moment-skeleton absolute inset-0 z-10 ${
            reducedMotion ? 'moment-skeleton-static' : ''
          }`}
        />
      )}

      {/* Aesthetic Navy/Cyan Fallback on Media Load Failure */}
      {status === 'error' && (
        <div
          role="status"
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-br from-[#191F4C]/95 via-[#12173B] to-[#0F1435] p-5 text-center"
        >
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#42D1E5]/30 bg-[#42D1E5]/10 text-[#42D1E5]">
            {item.type === 'video' ? (
              <VideoOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <ImageOff className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <p className="font-display text-sm font-bold text-[#DED2D6]">{t.mediaErrorTitle}</p>
          <p className="mt-1 max-w-[200px] text-xs leading-relaxed text-[#5B95B5]">
            {t.mediaErrorSubtitle}
          </p>
        </div>
      )}

      {/* Image Slide */}
      {item.type === 'image' && shouldLoad && status !== 'error' && (
        <img
          ref={imgRef}
          src={item.src}
          alt={altText}
          width={item.width}
          height={item.height}
          draggable={false}
          referrerPolicy="no-referrer"
          loading={isActive ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={handleImageLoad}
          onError={handleMediaError}
          className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
            status === 'ready' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Video Slide */}
      {item.type === 'video' && shouldLoad && status !== 'error' && (
        <div className="relative h-full w-full">
          {/* Video Element */}
          <video
            ref={videoRef}
            src={playbackActivated || !hasPoster ? item.src : undefined}
            poster={item.poster}
            preload={hasPoster && !playbackActivated ? 'none' : 'metadata'}
            playsInline
            muted={false}
            controls={false}
            disablePictureInPicture
            aria-label={altText}
            onLoadedData={handleVideoLoadedData}
            onCanPlay={() => {
              if (!hasPoster) setStatus('ready');
              setIsVideoLoading(false);
            }}
            onWaiting={handleVideoWaiting}
            onPlaying={handleVideoPlaying}
            onPause={handleVideoPause}
            onEnded={handleVideoPause}
            onError={handleMediaError}
            className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
              status === 'ready' || playbackActivated ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Poster Image Layer for crisp skeleton tracking before playback begins */}
          {hasPoster && !isPlaying && (
            <img
              ref={imgRef}
              src={item.poster}
              alt={altText}
              draggable={false}
              referrerPolicy="no-referrer"
              loading={isActive ? 'eager' : 'lazy'}
              decoding="async"
              onLoad={handleImageLoad}
              onError={handleMediaError}
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
                status === 'ready' ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          {/* Subtle gradient scrim for play control legibility */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
              isPlaying
                ? 'bg-gradient-to-t from-[#0B1028]/55 via-transparent to-transparent opacity-60'
                : 'bg-[#0B1028]/25 opacity-100'
            }`}
          />

          {/* Video Buffering / Loading Indicator */}
          {isVideoLoading && (
            <div
              role="status"
              data-no-flip="true"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#0B1028]/55 backdrop-blur-[2px]"
            >
              <Loader2
                className="h-7 w-7 animate-spin text-[#42D1E5]"
                aria-hidden="true"
              />
              <span className="text-xs font-medium tracking-wide text-[#DED2D6]">
                {t.videoLoadingLabel}
              </span>
            </div>
          )}

          {/* Manual Play / Pause Control (does NOT trigger card flip) */}
          {status === 'ready' && !isVideoLoading && (
            <button
              type="button"
              data-no-flip="true"
              onClick={handleVideoToggle}
              aria-label={isPlaying ? t.pauseVideoAria : t.playVideoAria}
              className={`absolute z-20 flex cursor-pointer items-center justify-center rounded-full border border-[#42D1E5]/60 bg-[#0F1435]/80 text-[#42D1E5] shadow-[0_8px_24px_rgba(7,10,28,0.65)] transition-all duration-150 hover:border-[#42D1E5] hover:bg-[#42D1E5] hover:text-[#0F1435] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5] ${
                isPlaying
                  ? 'bottom-3 right-3 h-11 w-11 opacity-85 hover:opacity-100'
                  : 'left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2'
              }`}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
});
