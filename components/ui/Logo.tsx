"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Logo({ size = "md", className }: LogoProps) {
  const sizeClass = {
    sm: "text-3xl",
    md: "text-6xl",
    lg: "text-8xl sm:text-9xl",
  }[size];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 180, damping: 18 }}
      className={cn(
        "font-display select-none inline-flex items-center gap-2",
        sizeClass,
        className
      )}
    >
      <motion.span
        animate={{
          backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        className="bg-clip-text text-transparent tracking-tight"
        style={{
          backgroundImage:
            "linear-gradient(90deg, #FF2D78, #B14EFF, #00D4FF, #39FF14, #FFB800, #FF2D78)",
          backgroundSize: "300% 100%",
          filter: "drop-shadow(0 0 22px rgba(255,45,120,0.55))",
        }}
      >
        DRINK
      </motion.span>
      <motion.span
        animate={{ rotate: [0, -8, 8, -4, 4, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="inline-block"
      >
        🍻
      </motion.span>
      <motion.span
        animate={{
          backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        className="bg-clip-text text-transparent tracking-tight"
        style={{
          backgroundImage:
            "linear-gradient(90deg, #00D4FF, #39FF14, #FFB800, #FF2D78, #B14EFF, #00D4FF)",
          backgroundSize: "300% 100%",
          filter: "drop-shadow(0 0 22px rgba(0,212,255,0.55))",
        }}
      >
        UP
      </motion.span>
    </motion.div>
  );
}
