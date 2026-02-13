"use client";

import { useMemo } from "react";

interface EqualizerProps {
  isPlaying: boolean;
  barCount?: number;
}

export default function Equalizer({ isPlaying, barCount = 32 }: EqualizerProps) {
  // 각 바의 애니메이션 딜레이를 랜덤하게 생성 (메모이제이션)
  const bars = useMemo(() => {
    return Array.from({ length: barCount }, (_, i) => ({
      id: i,
      delay: Math.random() * 0.8,
      duration: 0.4 + Math.random() * 0.4,
      maxHeight: 40 + Math.random() * 60, // 40% ~ 100%
    }));
  }, [barCount]);

  return (
    <div className="flex items-end justify-center gap-[2px] h-12 mb-4 px-4">
      {bars.map((bar) => (
        <div
          key={bar.id}
          className="w-1 rounded-t-full transition-all duration-150"
          style={{
            height: isPlaying ? `${bar.maxHeight}%` : "10%",
            background: `linear-gradient(to top, 
              var(--primary) 0%, 
              var(--secondary) 50%, 
              var(--accent) 100%)`,
            opacity: isPlaying ? 1 : 0.3,
            animation: isPlaying
              ? `equalize ${bar.duration}s ease-in-out ${bar.delay}s infinite`
              : "none",
            boxShadow: isPlaying ? "0 0 8px var(--primary-glow)" : "none",
          }}
        />
      ))}
    </div>
  );
}
