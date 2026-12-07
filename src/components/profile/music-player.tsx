"use client";

import { useRef, useState, useEffect } from "react";
import { Play, Pause, Volume2, SlidersHorizontal, Trash2, ArrowUpRight } from "lucide-react";

type MusicWidgetConfig = {
  title: string;
  artist: string;
  url: string;
};

export function MusicPlayer({
  config,
  onPlayPause,
  onVolumeChange,
  onRemove,
}: {
  config: MusicWidgetConfig;
  onPlayPause: (playing: boolean) => void;
  onVolumeChange: (volume: number) => void;
  onRemove: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {
        // Autoplay prevented by browser
      });
    }
    setIsPlaying(!isPlaying);
    onPlayPause(!isPlaying);
  };

  return (
    <div className="flex items-center gap-3 rounded-xl border px-3.5 py-3 bg-white/[0.04] backdrop-blur-sm">
      <div className="size-10 rounded-full bg-primary/10 text-primary/70 flex items-center justify-center">
        <Play className="size-3.5 fill-current" aria-hidden="true" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="truncate text-sm font-medium">{config.title}</p>
        <p className="text-[10px] text-muted-foreground truncate">{config.artist || "Now playing"}</p>
      </div>

      {config.url ? (
        <a
          href={config.url}
          target="_blank"
          rel="noreferrer noopener"
          className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground"
        >
          Listen
          <ArrowUpRight className="size-3.5 ml-1" aria-hidden="true" />
        </a>
      ) : (
        <div className="flex size-8 shrink-0 items-center justify-center text-muted-foreground">
          <svg
            viewBox="0 0 24 24"
            width={16}
            height={16}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
           aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10"/>
            <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
            <line x1="9" y1="9" x2="9.01" y2="9"/>
            <line x1="15" y1="9" x2="15.01" y2="9"/>
          </svg>
        </div>
      )}

      <div className="flex size-9 shrink-0 items-center justify-center gap-1">
        <button
          onClick={() => audioRef.current?.pause()}
          disabled={!isPlaying || !audioRef.current}
          className="size-7 rounded-md border border-white/10 hover:bg-white/5 transition-colors"
          aria-label="Pause"
        >
          <Pause className="size-3.5" aria-hidden="true" />
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          className="w-24 appearance-none rounded-md bg-white/10 h-1.5 text-xs"
        />
      </div>
    </div>
  );
}