import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Maximize, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { ExperienceVideoConfig } from '../data/defaultContent';
import { Language } from '../i18n/translations';
import { MEDIA_ASSETS } from '../data/brandData';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

interface ExperienceVideoPlayerProps {
  video?: ExperienceVideoConfig;
  placeholderLabel: string;
  language: Language;
}

type ParsedSource =
  | { type: 'native'; src: string }
  | { type: 'youtube'; embedUrl: string; id: string }
  | { type: 'vimeo'; embedUrl: string; id: string }
  | { type: 'none' };

function parseVideoUrl(rawUrl?: string): ParsedSource {
  const url = (rawUrl || '').trim();
  if (!url) return { type: 'none' };

  // YouTube formats: watch?v=, youtu.be/, embed/, shorts/
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/i
  );
  if (ytMatch?.[1]) {
    const id = ytMatch[1];
    return {
      type: 'youtube',
      id,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&playsinline=1&rel=0&modestbranding=1&enablejsapi=1`,
    };
  }

  // Vimeo formats: vimeo.com/123456, player.vimeo.com/video/123456
  const vimeoMatch = url.match(/(?:player\.vimeo\.com\/video\/|vimeo\.com\/)(\d{5,14})/i);
  if (vimeoMatch?.[1]) {
    const id = vimeoMatch[1];
    return {
      type: 'vimeo',
      id,
      embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&muted=1&loop=1&dnt=1&playsinline=1`,
    };
  }

  return { type: 'native', src: url };
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const ExperienceVideoPlayer: React.FC<ExperienceVideoPlayerProps> = ({
  video,
  placeholderLabel,
  language,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const clipFrameRef = useRef<HTMLDivElement>(null);
  const parallaxMediaRef = useRef<HTMLDivElement>(null);
  const videoElRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const hideTimerRef = useRef<number | null>(null);

  const source = useMemo(() => parseVideoUrl(video?.videoUrl), [video?.videoUrl]);
  const posterSrc = video?.posterUrl || MEDIA_ASSETS.pubInterior;
  const caption = video?.caption?.[language]?.trim() || '';

  const [inView, setInView] = useState(false);
  const [iframeActive, setIframeActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Reset state if source URL changes from admin
  useEffect(() => {
    setIsPlaying(false);
    setUserPaused(false);
    setHasInteracted(false);
    setIsMuted(true);
    setIframeActive(false);
    setProgress(0);
    setCurrentTime(0);
  }, [video?.videoUrl]);

  // Clip-path inset reveal + subtle scroll parallax inside frame
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !containerRef.current || !clipFrameRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        clipFrameRef.current,
        { clipPath: 'inset(12% 0% 12% 0%)', scale: 1.06, opacity: 0.85 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          opacity: 1,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );

      if (parallaxMediaRef.current) {
        gsap.fromTo(
          parallaxMediaRef.current,
          { scale: 1.2, yPercent: -4 },
          {
            scale: 1,
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Autoplay muted when >= 50% visible; pause when out of viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visibleEnough = entry.intersectionRatio >= 0.5;
        setInView(visibleEnough);

        if (source.type === 'native' && videoElRef.current) {
          if (visibleEnough && !userPaused) {
            videoElRef.current
              .play()
              .then(() => setIsPlaying(true))
              .catch(() => setIsPlaying(false));
          } else {
            videoElRef.current.pause();
            setIsPlaying(false);
          }
        } else if (source.type === 'youtube' || source.type === 'vimeo') {
          if (visibleEnough) {
            setIframeActive(true);
            if (!userPaused) setIsPlaying(true);
          }
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [source, userPaused]);

  const scheduleHideControls = () => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    setControlsVisible(true);
    hideTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
    }, 2400);
  };

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, []);

  const handleTogglePlay = () => {
    scheduleHideControls();
    if (source.type === 'native' && videoElRef.current) {
      const vid = videoElRef.current;
      // First user interaction unmutes automatically
      if (!hasInteracted) {
        setHasInteracted(true);
        vid.muted = false;
        setIsMuted(false);
      }
      if (vid.paused) {
        setUserPaused(false);
        vid
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      } else {
        setUserPaused(true);
        vid.pause();
        setIsPlaying(false);
      }
      return;
    }

    if (source.type === 'youtube' || source.type === 'vimeo') {
      setIframeActive(true);
      if (iframeRef.current?.contentWindow) {
        const nextPlaying = !isPlaying;
        setUserPaused(!nextPlaying);
        setIsPlaying(nextPlaying);
        if (source.type === 'youtube') {
          iframeRef.current.contentWindow.postMessage(
            JSON.stringify({
              event: 'command',
              func: nextPlaying ? 'playVideo' : 'pauseVideo',
              args: [],
            }),
            '*'
          );
          if (!hasInteracted) {
            setHasInteracted(true);
            setIsMuted(false);
            iframeRef.current.contentWindow.postMessage(
              JSON.stringify({ event: 'command', func: 'unMute', args: [] }),
              '*'
            );
          }
        } else {
          iframeRef.current.contentWindow.postMessage(
            JSON.stringify({ method: nextPlaying ? 'play' : 'pause' }),
            '*'
          );
        }
      }
    }
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    scheduleHideControls();
    setHasInteracted(true);
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    if (source.type === 'native' && videoElRef.current) {
      videoElRef.current.muted = nextMuted;
    } else if (source.type === 'youtube' && iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: nextMuted ? 'mute' : 'unMute', args: [] }),
        '*'
      );
    }
  };

  const handleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    scheduleHideControls();
    const target = clipFrameRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      void target.requestFullscreen?.().catch(() => {});
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (source.type !== 'native' || !videoElRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    videoElRef.current.currentTime = ratio * duration;
    setProgress(ratio * 100);
  };

  const cursorModeAttr =
    source.type === 'none' ? 'view' : isPlaying ? 'pause' : 'play';

  return (
    <div ref={containerRef} className="mt-10 max-w-[1200px] mx-auto">
      <div
        ref={clipFrameRef}
        data-cursor={cursorModeAttr}
        onMouseEnter={scheduleHideControls}
        onMouseMove={scheduleHideControls}
        onMouseLeave={() => setControlsVisible(false)}
        onClick={handleTogglePlay}
        className="group relative aspect-video w-full rounded-[12px] overflow-hidden bg-[#120406] border border-white/15 shadow-[0_26px_65px_rgba(0,0,0,0.48)] cursor-pointer select-none"
      >
        {/* Inner parallax wrapper */}
        <div ref={parallaxMediaRef} className="absolute inset-0 w-full h-full will-change-transform">
          {source.type === 'native' ? (
            <video
              ref={videoElRef}
              src={source.src}
              poster={posterSrc}
              muted={isMuted}
              loop
              playsInline
              preload="metadata"
              onTimeUpdate={() => {
                const vid = videoElRef.current;
                if (!vid) return;
                setCurrentTime(vid.currentTime);
                if (vid.duration) {
                  setDuration(vid.duration);
                  setProgress((vid.currentTime / vid.duration) * 100);
                }
              }}
              onLoadedMetadata={() => {
                if (videoElRef.current?.duration) {
                  setDuration(videoElRef.current.duration);
                }
              }}
              className="w-full h-full object-cover"
            />
          ) : source.type === 'youtube' || source.type === 'vimeo' ? (
            <>
              <ResilientImage
                src={posterSrc}
                fallbackSrc={MEDIA_ASSETS.pubInterior}
                alt={caption || 'Halmaek Experience Video'}
                className="w-full h-full object-cover"
              />
              {(iframeActive || inView) && (
                <iframe
                  ref={iframeRef}
                  src={source.embedUrl}
                  title={caption || 'Halmaek Experience Video'}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  loading="lazy"
                  className="absolute inset-0 w-full h-full border-0"
                />
              )}
            </>
          ) : (
            <ResilientImage
              src={posterSrc}
              fallbackSrc={MEDIA_ASSETS.pubInterior}
              alt={placeholderLabel}
              className="w-full h-full object-cover brightness-[0.82] transition-transform duration-700 group-hover:scale-[1.03]"
            />
          )}
        </div>

        {/* Subtle bottom vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25"
        />

        {/* Placeholder state when no videoUrl is configured yet */}
        {source.type === 'none' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#E60012]/90 border-2 border-white/40 text-white flex items-center justify-center shadow-[0_14px_34px_rgba(230,0,18,0.5)]">
              <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
            </div>
            <p className="mt-4 inline-flex items-center px-4 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-xs sm:text-sm font-bold text-white tracking-wide">
              {placeholderLabel}
            </p>
          </div>
        )}

        {/* Custom hover / tap controls for active videos */}
        {source.type !== 'none' && (
          <>
            {/* Center large Play / Pause button */}
            <div
              className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 z-10 ${
                !isPlaying || controlsVisible ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#E60012]/90 hover:bg-[#E60012] border-2 border-white/40 text-white flex items-center justify-center shadow-[0_14px_36px_rgba(230,0,18,0.55)] backdrop-blur-sm transition-transform duration-200 group-hover:scale-105">
                {isPlaying ? (
                  <Pause className="w-7 h-7 sm:w-8 sm:h-8 fill-current" />
                ) : (
                  <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
                )}
              </div>
            </div>

            {/* Bottom control bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className={`absolute inset-x-0 bottom-0 z-20 p-3 sm:p-5 bg-gradient-to-t from-black/90 via-black/55 to-transparent transition-opacity duration-300 ${
                controlsVisible || !isPlaying ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {/* Thin red progress bar (native videos) */}
              {source.type === 'native' && (
                <div
                  onClick={handleSeek}
                  role="slider"
                  aria-label="Video progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress)}
                  className="w-full h-1.5 bg-white/25 rounded-full overflow-hidden mb-3 cursor-pointer hover:h-2 transition-all"
                >
                  <div
                    className="h-full bg-[#E60012] rounded-full transition-[width] duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="w-9 h-9 rounded-full bg-white/15 hover:bg-[#E60012] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                    className="w-9 h-9 rounded-full bg-white/15 hover:bg-[#E60012] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  {source.type === 'native' && duration > 0 && (
                    <span className="text-[11px] font-bold text-white/85 tabular-nums shrink-0">
                      {formatSeconds(currentTime)} / {formatSeconds(duration)}
                    </span>
                  )}

                  {caption && (
                    <span className="text-xs sm:text-sm font-medium text-white/90 truncate hidden sm:inline">
                      {caption}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Fullscreen"
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-[#E60012] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <Maximize className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {caption && (
        <p className="mt-3 text-center text-xs sm:text-sm text-white/90 font-medium">{caption}</p>
      )}
    </div>
  );
};
