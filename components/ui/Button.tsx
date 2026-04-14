"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { SoundManager } from "@/lib/sounds";
import { forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "gold";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "ref"> {
  variant?: Variant;
  size?: "sm" | "md" | "lg" | "xl";
  glow?: boolean;
  sound?: boolean;
  fullWidth?: boolean;
}

const variantClass: Record<Variant, string> = {
  primary:
    "bg-neon-gradient text-white shadow-glow-pink hover:shadow-glow-purple",
  secondary:
    "bg-white/5 text-white border border-white/15 hover:bg-white/10",
  ghost: "bg-transparent text-white/80 hover:text-white hover:bg-white/5",
  danger:
    "bg-neon-pink text-white shadow-glow-pink hover:brightness-110",
  gold: "bg-neon-gold text-black shadow-glow-gold hover:brightness-110",
};

const sizeClass = {
  sm: "px-3 py-2 text-sm rounded-xl",
  md: "px-5 py-3 text-base rounded-2xl",
  lg: "px-6 py-4 text-lg rounded-2xl",
  xl: "px-8 py-5 text-xl rounded-3xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      glow = false,
      sound = true,
      fullWidth,
      className,
      children,
      onClick,
      ...props
    },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.94 }}
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 380, damping: 22 }}
        className={cn(
          "relative font-display tracking-wide uppercase select-none",
          "transition-all focus:outline-none focus:ring-2 focus:ring-white/30",
          "disabled:opacity-40 disabled:cursor-not-allowed",
          variantClass[variant],
          sizeClass[size],
          fullWidth && "w-full",
          glow && "animate-pulse-glow",
          className
        )}
        onClick={(e) => {
          if (sound) SoundManager.playTap();
          onClick?.(e);
        }}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
