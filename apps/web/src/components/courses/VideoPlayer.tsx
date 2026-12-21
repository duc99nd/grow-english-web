'use client';

import { Button, Slider, cn } from '@english-learning/ui';
import { Loader2, Maximize, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface VideoPlayerProps {
  videoUrl: string;
  title: string;
  onProgress?: (watchedSeconds: number, totalSeconds: number) => void;
  onComplete?: () => void;
  initialProgress?: number;
  watermark?: string;
  onNext?: () => void;
  hasNext?: boolean;
}

export function VideoPlayer({
  videoUrl,
  title,
  onProgress,
  onComplete,
  initialProgress = 0,
  watermark,
  onNext,
  hasNext,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isPiP, setIsPiP] = useState(false);
  const [isEnded, setIsEnded] = useState(false);

  // Format time (keep existing)
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Progress reporting (keep existing)
  useEffect(() => {
    if (isPlaying && onProgress) {
      progressIntervalRef.current = setInterval(() => {
        if (videoRef.current) {
          onProgress(videoRef.current.currentTime, videoRef.current.duration);
        }
      }, 30000);
    }

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [isPlaying, onProgress]);

  // Set initial progress (keep existing)
  useEffect(() => {
    if (videoRef.current && initialProgress > 0 && duration > 0) {
      videoRef.current.currentTime = initialProgress;
    }
  }, [initialProgress, duration]);

  // Disable right-click (keep existing)
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };
    const container = containerRef.current;
    if (container) container.addEventListener('contextmenu', handleContextMenu);
    return () => container?.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  const handlePlayPause = useCallback(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
      if (isEnded) setIsEnded(false); // Reset ended state if replaying
    }
  }, [isPlaying, isEnded]);

  const handleTimeUpdate = useCallback(() => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      // Check for completion (90%+)
      const progress = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      if (progress >= 90 && onComplete) {
        onComplete();
      }
    }
  }, [onComplete]);

  const handleLoadedMetadata = useCallback(() => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      setIsLoading(false);
    }
  }, []);

  const handleSeek = useCallback((value: number[]) => {
    if (videoRef.current) {
      videoRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  }, []);

  const handleVolumeChange = useCallback((value: number[]) => {
    if (videoRef.current) {
      videoRef.current.volume = value[0];
      setVolume(value[0]);
      setIsMuted(value[0] === 0);
    }
  }, []);

  const toggleMute = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  }, [isMuted]);

  const handleFullscreen = useCallback(() => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  }, []);

  const togglePiP = useCallback(async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPiP(false);
      } else if (videoRef.current) {
        await videoRef.current.requestPictureInPicture();
        setIsPiP(true);
      }
    } catch {
      /* PiP may not be supported */
    }
  }, []);

  const handlePlaybackRateChange = useCallback((rate: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
    }
  }, []);

  // Ended Handler
  const handleEnded = useCallback(() => {
    setIsPlaying(false);
    setIsEnded(true);
    // Auto-next could be triggered here after a delay if desired
  }, []);

  // Hide controls logic (keep existing)
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const handleMouseMove = () => {
      setShowControls(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (isPlaying) setShowControls(false);
      }, 3000);
    };
    const container = containerRef.current;
    if (container) container.addEventListener('mousemove', handleMouseMove);
    return () => {
      clearTimeout(timeout);
      container?.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isPlaying]);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video bg-black rounded-lg overflow-hidden group"
    >
      <video
        ref={videoRef}
        src={videoUrl}
        className="w-full h-full"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onWaiting={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
        onEnded={handleEnded}
        playsInline
      >
        <track kind="captions" src="" label="Captions" default />
      </video>

      {watermark && (
        <div className="absolute top-4 right-4 text-white/30 text-sm font-mono pointer-events-none select-none z-10">
          {watermark}
        </div>
      )}

      {/* Center Overlay: Loading / Video Ended */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
        {isLoading ? (
          <Loader2 className="w-12 h-12 text-white animate-spin" />
        ) : isEnded && hasNext ? (
          <div className="bg-black/80 p-6 rounded-xl text-center pointer-events-auto animate-in fade-in zoom-in">
            <h3 className="text-white font-semibold mb-4">Lesson Complete!</h3>
            <Button onClick={onNext} className="gap-2">
              <span className="text-lg">Next Lesson</span>
              <Play className="w-4 h-4 fill-current" />
            </Button>
            <button
              type="button"
              onClick={() => {
                setIsEnded(false);
                handlePlayPause();
              }}
              className="block mt-4 text-sm text-gray-400 hover:text-white mx-auto"
            >
              Replay Video
            </button>
          </div>
        ) : (
          !isPlaying &&
          !isEnded && (
            <button
              type="button"
              onClick={handlePlayPause}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handlePlayPause();
              }}
              className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center pointer-events-auto cursor-pointer hover:bg-white/30 transition-colors"
            >
              <Play className="w-10 h-10 text-white ml-1 fill-white" />
            </button>
          )
        )}
      </div>

      {/* Controls Overlay */}
      <div
        className={cn(
          'absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pt-12 pb-4 px-4 transition-opacity duration-300 z-30',
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0'
        )}
      >
        <p className="text-white text-sm mb-2 truncate font-medium drop-shadow-md">{title}</p>
        <div className="mb-3">
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={1}
            onValueChange={handleSeek}
            className="cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={handlePlayPause}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current" />
              )}
            </Button>

            {/* Next Button (Mini) */}
            {hasNext && (
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20"
                onClick={onNext}
                title="Next Lesson"
              >
                <Play className="w-4 h-4 translate-x-0.5" />
                <span className="sr-only">Next</span>
              </Button>
            )}

            <div className="flex items-center gap-2 group/vol">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20"
                onClick={toggleMute}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </Button>
              <div className="w-0 overflow-hidden group-hover/vol:w-20 transition-all duration-300">
                <Slider
                  value={[isMuted ? 0 : volume]}
                  max={1}
                  step={0.1}
                  onValueChange={handleVolumeChange}
                  className="w-20 cursor-pointer"
                />
              </div>
            </div>

            <span className="text-white text-xs ml-2 font-mono">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Playback Rate */}
            <div className="relative group/speed">
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/20 text-xs font-medium min-w-[3rem]"
              >
                {playbackRate}x
              </Button>
              <div className="absolute bottom-full right-0 mb-2 hidden group-hover/speed:block">
                <div className="bg-black/90 border border-white/10 rounded-lg p-1 flex flex-col gap-0.5 shadow-xl">
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                    <button
                      type="button"
                      key={rate}
                      className={cn(
                        'px-3 py-1.5 text-sm rounded hover:bg-white/20 text-left min-w-[80px]',
                        playbackRate === rate ? 'text-primary font-bold' : 'text-white'
                      )}
                      onClick={() => handlePlaybackRateChange(rate)}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* PiP Button */}
            <Button
              variant="ghost"
              size="icon"
              className={cn('text-white hover:bg-white/20', isPiP && 'text-primary')}
              onClick={togglePiP}
              title="Picture in Picture"
            >
              <div className="relative w-5 h-4 border-2 border-current rounded-sm flex items-end justify-end">
                <div className="w-2 h-1.5 bg-current mb-0.5 mr-0.5 rounded-[1px]" />
              </div>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={handleFullscreen}
            >
              <Maximize className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
