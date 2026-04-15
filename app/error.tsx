"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global error boundary]", error);
  }, [error]);

  return (
    <div className="min-h-dvh flex items-center justify-center px-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
      >
        <Card glow="pink" className="p-6 max-w-md text-center flex flex-col gap-4">
          <Logo size="sm" />
          <div className="text-6xl">🍺💥</div>
          <h1 className="font-display text-3xl text-gradient">Spilled the drinks</h1>
          <p className="text-white/70">
            Someone just spilled a drink on our servers. Give it a second and try again.
          </p>
          <div className="flex flex-col gap-2">
            <Button onClick={() => reset()} glow fullWidth>
              Try that again
            </Button>
            <Link href="/" className="w-full">
              <Button variant="secondary" fullWidth>
                Take me home
              </Button>
            </Link>
          </div>
          {error.digest && (
            <p className="text-[10px] font-mono text-white/30">
              {error.digest}
            </p>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
