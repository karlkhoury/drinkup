"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AvatarProps {
  emoji: string;
  size?: "sm" | "md" | "lg" | "xl" | "hero";
  glow?: boolean;
  className?: string;
}

const sizeClass = {
  sm: "w-10 h-10 text-xl",
  md: "w-14 h-14 text-2xl",
  lg: "w-20 h-20 text-4xl",
  xl: "w-28 h-28 text-6xl",
  hero: "w-40 h-40 text-8xl",
};

export function Avatar({ emoji, size = "md", glow, className }: AvatarProps) {
  return (
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className={cn(
        "flex items-center justify-center rounded-full",
        "bg-gradient-to-br from-white/10 to-white/[0.02] border border-white/20 backdrop-blur",
        glow && "shadow-glow-pink",
        sizeClass[size],
        className
      )}
    >
      <span className="drop-shadow-[0_0_12px_rgba(255,255,255,0.3)]">
        {emoji}
      </span>
    </motion.div>
  );
}
