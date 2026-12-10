"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { Play, Pause, SpeakerHigh as Volume2, SpeakerX as VolumeX, WarningCircle as AlertCircle } from "@phosphor-icons/react/ssr";

const AudioWaveform = dynamic(() => import("@/components/landing/audio-waveform").then((module) => module.AudioWaveform), {
  loading: () => <div className="features-waveform" aria-hidden="true" />,
});

export type MusicWidgetConfig = {
  title: string;
  artist: string;
  url: string;
  coverArt?: string;
};

/**
 * HTML5 audio with no autoplay. Playback only starts from an explicit press,
 * and a missing or unplayable file shows an inline message instead of a silent
 * broken control.
 */
export function MusicPlayer({
  config,
  accent,
  demo,
}: {
  config: MusicWidgetConfig;
  accent?: string;
  demo?: "preview" | "showcase" | "compact";
}) {
  const compact = demo === "compact";
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  // Remember which source failed instead of resetting state in an effect, so
  // a corrected URL recovers without a remount.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const unavailable = !config.url || failedUrl === config.url;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setProgress(audio.currentTime);
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onDurationChange = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onEnded = () => setIsPlaying(false);
    const onError = () => {
      setFailedUrl(config.url);
      setIsPlaying(false);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    onDurationChange();

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audio.pause();
    };
  }, [config.url]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || unavailable) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          // Autoplay policies or an unplayable source: keep the UI paused.
          setIsPlaying(false);
        });
    }
  }, [isPlaying, unavailable]);

  const handleSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const time = Number.parseFloat(event.target.value);
    audio.currentTime = time;
    setProgress(time);
  };

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex w-full flex-col gap-2" data-features-player={demo} data-playing={demo ? isPlaying : undefined}>
      {config.url && !unavailable ? (
        <audio
          ref={audioRef}
          src={config.url}
          preload={compact ? "none" : "metadata"}
          onPlay={(event) => {
            if (!demo) return;
            const active = event.currentTarget;
            for (const audio of document.querySelectorAll<HTMLAudioElement>("[data-features-player] audio")) {
              if (audio !== active) audio.pause();
            }
          }}
          onPause={() => setIsPlaying(false)}
        />
      ) : null}

      <div className="flex items-center gap-3">
        {config.coverArt ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={config.coverArt}
            alt=""
            width={40}
            height={40}
            className={compact ? "size-8 shrink-0 rounded object-cover" : "size-10 shrink-0 rounded-lg object-cover"}
          />
        ) : !compact ? (
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: accent || "#ffffff", color: "#0a0a0a" }}
          >
            <Play className="size-4 fill-current" aria-hidden="true" />
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <p className={compact ? "truncate text-xs font-medium" : "truncate text-sm font-medium"}>{config.title}</p>
          <p className={compact ? "truncate text-[10px] text-white/70" : "truncate text-[11px] text-white/40"}>
            {unavailable ? "Track unavailable" : config.artist || "Now playing"}
            {demo === "showcase" && !unavailable && " · Demo audio"}
          </p>
        </div>

        <button
          type="button"
          onClick={togglePlay}
          disabled={unavailable}
          className="flex size-8 shrink-0 items-center justify-center rounded-full transition-opacity disabled:opacity-40"
          style={{ backgroundColor: accent || "#ffffff", color: "#0a0a0a" }}
          aria-label={unavailable ? "Track unavailable" : isPlaying ? "Pause" : "Play"}
        >
          {unavailable ? (
            <AlertCircle className="size-3.5" aria-hidden="true" />
          ) : isPlaying ? (
            <Pause className="size-3.5" aria-hidden="true" />
          ) : (
            <Play className="size-3.5 fill-current" aria-hidden="true" />
          )}
        </button>
      </div>

      {unavailable ? (
        <p className="text-[10px] leading-relaxed text-white/35" role="status">
          {demo ? "The demo audio could not be loaded." : "This track could not be loaded. Check the file or URL in the editor."}
        </p>
      ) : compact ? null : (
        <>
          {demo === "showcase" && (
            <AudioWaveform progress={progress} duration={duration} playing={isPlaying} onSeek={handleSeek} />
          )}
          {/* Progress bar */}
          <div className={demo === "showcase" ? "features-waveform__times" : "flex items-center gap-2"}>
            <span className="w-8 text-right font-mono text-[9px] text-white/30">
              {formatTime(progress)}
            </span>
            {demo !== "showcase" && <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={progress}
              onChange={handleSeek}
              className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/10 accent-white"
              aria-label="Seek"
            />}
            <span className="w-8 font-mono text-[9px] text-white/30">
              {formatTime(duration)}
            </span>
          </div>

          {/* Volume control */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted((current) => !current)}
              className="text-white/40 transition-colors hover:text-white"
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted ? (
                <VolumeX className="size-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="size-3.5" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : volume}
              onChange={(event) => {
                const value = Number.parseFloat(event.target.value);
                setVolume(value);
                setMuted(value === 0);
              }}
              className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/10 accent-white"
              aria-label="Volume"
            />
          </div>
        </>
      )}
    </div>
  );
}
