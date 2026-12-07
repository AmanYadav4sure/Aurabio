"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";

export type MusicWidgetConfig = {
  title: string;
  artist: string;
  url: string;
  coverArt?: string;
};

export function MusicPlayer({
  config,
  accent,
}: {
  config: MusicWidgetConfig;
  accent?: string;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setProgress(audio.currentTime);
      setDuration(audio.duration || 0);
    };
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.volume = volume;

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    };
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch(() => {
        // Autoplay prevented by browser — user must interact
      });
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const time = parseFloat(e.target.value);
    audio.currentTime = time;
    setProgress(time);
  };

  const formatTime = (seconds: number) => {
    if (!isFinite(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-3.5 py-3">
      <audio ref={audioRef} src={config.url} preload="metadata" />

      <div className="flex items-center gap-3">
        {config.coverArt ? (
          <img
            src={config.coverArt}
            alt={config.title}
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-lg object-cover"
          />
        ) : (
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: accent || "#ffffff", color: "#0a0a0a" }}
          >
            <Play className="size-4 fill-current" aria-hidden="true" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{config.title}</p>
          <p className="truncate text-[11px] text-white/40">
            {config.artist || "Now playing"}
          </p>
        </div>

        <button
          onClick={togglePlay}
          className="flex size-8 shrink-0 items-center justify-center rounded-full transition-colors"
          style={{ backgroundColor: accent || "#ffffff", color: "#0a0a0a" }}
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause className="size-3.5" aria-hidden="true" />
          ) : (
            <Play className="size-3.5 fill-current" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-2">
        <span className="w-8 text-right font-mono text-[9px] text-white/30">
          {formatTime(progress)}
        </span>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.1}
          value={progress}
          onChange={handleSeek}
          className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/10 accent-white"
          aria-label="Seek"
        />
        <span className="w-8 font-mono text-[9px] text-white/30">
          {formatTime(duration)}
        </span>
      </div>

      {/* Volume control */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setMuted(!muted)}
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
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            setVolume(v);
            setMuted(v === 0);
          }}
          className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/10 accent-white"
          aria-label="Volume"
        />
      </div>
    </div>
  );
}