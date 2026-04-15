"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { UserChip } from "@/components/auth/UserChip";
import { HowToPlay } from "@/components/tutorial/HowToPlay";
import { PACKS } from "@/data/packs";
import { QUESTIONS } from "@/data/questions";

export default function LandingPage() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-between px-6 py-6 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md flex items-center justify-between"
      >
        <span className="text-xs font-display uppercase tracking-widest text-white/40">
          v0.3 · monetized
        </span>
        <UserChip />
      </motion.div>

      <div className="flex-1 flex flex-col items-center justify-center gap-8 w-full max-w-md py-6">
        <div className="text-center flex flex-col items-center gap-3">
          <Logo size="lg" />
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-lg text-white/70 font-body"
          >
            Every phone a controller.
            <br />
            One host. Pure chaos.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="w-full flex flex-col gap-3"
        >
          <Link href="/host/create" className="w-full">
            <Button size="xl" glow fullWidth>
              Host a Room 🎤
            </Button>
          </Link>
          <Link href="/join" className="w-full">
            <Button variant="secondary" size="lg" fullWidth>
              Join a Room
            </Button>
          </Link>

          <div className="flex items-center gap-3 my-1">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-[10px] font-display uppercase tracking-widest text-white/30">
              or
            </span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <Link href="/play/setup" className="w-full">
            <Button variant="ghost" size="md" fullWidth>
              Pass-the-phone mode 📱
            </Button>
          </Link>

          <Link href="/store" className="w-full">
            <Button variant="gold" size="md" fullWidth>
              🛒 Pack Store
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex gap-3 justify-center flex-wrap"
        >
          {PACKS.slice(0, 8).map((p) => (
            <motion.span
              key={p.slug}
              whileHover={{ y: -4, scale: 1.15 }}
              className="text-2xl"
              title={p.name}
            >
              {p.emoji}
            </motion.span>
          ))}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-center text-xs text-white/40 max-w-xs"
      >
        Drink responsibly. Know your limits. Never drive.
        <br />
        <span className="text-white/30">Ages 21+ / 18+ depending on locale.</span>
        <div className="mt-3">
          <HowToPlay />
        </div>
      </motion.div>
    </div>
  );
}
