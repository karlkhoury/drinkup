"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { forwardRef } from "react";

interface CardProps extends Omit<HTMLMotionProps<"div">, "ref"> {
  glow?: "pink" | "blue" | "green" | "gold" | "purple" | "none";
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ glow = "none", className, children, ...props }, ref) => {
    const glowClass = {
      pink: "shadow-glow-pink border-neon-pink/40",
      blue: "shadow-glow-blue border-neon-blue/40",
      green: "shadow-glow-green border-neon-green/40",
      gold: "shadow-glow-gold border-neon-gold/40",
      purple: "shadow-glow-purple border-neon-purple/40",
      none: "border-white/10",
    }[glow];

    return (
      <motion.div
        ref={ref}
        className={cn(
          "relative rounded-3xl border backdrop-blur-xl",
          "bg-gradient-to-br from-white/[0.08] to-white/[0.02]",
          glowClass,
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = "Card";
