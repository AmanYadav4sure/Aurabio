"use client";

import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, type ChangeEvent } from "react";

import { midnightWaveform } from "./midnight-waveform";

type WaveformProps = {
  progress: number;
  duration: number;
  playing: boolean;
  onSeek: (event: ChangeEvent<HTMLInputElement>) => void;
};

function WaveformBars() {
  return (
    <svg viewBox="0 0 480 72" preserveAspectRatio="none" focusable="false">
      {midnightWaveform.map((peak, index) => {
        const height = 3 + peak * 0.65;
        return <rect key={index} x={index * 5 + 0.75} y={(72 - height) / 2} width="3.5" height={height} rx="1.5" />;
      })}
    </svg>
  );
}

export function AudioWaveform({ progress, duration, playing, onSeek }: WaveformProps) {
  const reduced = useReducedMotion();
  const percentage = duration > 0 ? Math.min(100, Math.max(0, progress / duration * 100)) : 0;
  const position = useSpring(0, { stiffness: 190, damping: 31, mass: 0.55 });
  const reveal = useTransform(position, (value) => `inset(0 ${100 - value}% 0 0)`);
  const playhead = useTransform(position, (value) => `${value}%`);

  useEffect(() => {
    if (reduced || !playing || Math.abs(position.get() - percentage) > 5) {
      position.jump(percentage);
    } else {
      position.set(percentage);
    }
  }, [percentage, playing, position, reduced]);

  return (
    <div className="features-waveform" data-ready={duration > 0}>
      <div className="features-waveform__bars" aria-hidden="true">
        <WaveformBars />
        <motion.div className="features-waveform__played" style={{ clipPath: reveal }}>
          <WaveformBars />
        </motion.div>
        <motion.span className="features-waveform__playhead" style={{ left: playhead }} />
      </div>
      <input
        type="range"
        min={0}
        max={duration || 1}
        step={0.01}
        value={progress}
        disabled={!duration}
        aria-label="Seek"
        onChange={onSeek}
      />
    </div>
  );
}
