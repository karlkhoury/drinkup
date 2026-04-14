"use client";

import { useMemo } from "react";

interface BubbleProps {
  count?: number;
}

export function BubbleBackground({ count = 22 }: BubbleProps) {
  const bubbles = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => {
      const size = 20 + Math.random() * 80;
      const left = Math.random() * 100;
      const delay = Math.random() * 10;
      const duration = 10 + Math.random() * 14;
      const hue = ["#FF2D78", "#00D4FF", "#B14EFF", "#39FF14", "#FFB800"][
        Math.floor(Math.random() * 5)
      ];
      return { i, size, left, delay, duration, hue };
    });
  }, [count]);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      <div className="absolute inset-0 bg-party-gradient" />
      {bubbles.map((b) => (
        <span
          key={b.i}
          className="absolute rounded-full opacity-[0.12] blur-2xl"
          style={{
            width: b.size,
            height: b.size,
            left: `${b.left}%`,
            bottom: "-120px",
            background: `radial-gradient(circle, ${b.hue} 0%, transparent 70%)`,
            animation: `bubbleRise ${b.duration}s linear ${b.delay}s infinite`,
          }}
        />
      ))}
      <style jsx>{`
        @keyframes bubbleRise {
          0% {
            transform: translateY(0) scale(0.8);
            opacity: 0;
          }
          10% {
            opacity: 0.12;
          }
          90% {
            opacity: 0.12;
          }
          100% {
            transform: translateY(-110vh) scale(1.1);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
