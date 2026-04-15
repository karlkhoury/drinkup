"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useProfile, signOut } from "@/lib/auth";
import { isSubscriber } from "@/lib/entitlements";
import { AuthModal } from "./AuthModal";
import { Avatar } from "@/components/ui/Avatar";

export function UserChip() {
  const { profile, loading } = useProfile();
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  if (loading) {
    return <div className="w-10 h-10 rounded-full bg-white/5 animate-pulse" />;
  }

  if (!profile) {
    return (
      <>
        <button
          onClick={() => setAuthOpen(true)}
          className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 hover:bg-white/10 text-xs font-display uppercase tracking-wider text-white"
        >
          Sign in
        </button>
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </>
    );
  }

  const sub = isSubscriber(profile);
  const initial = (profile.display_name || profile.email || "?").charAt(0).toUpperCase();

  return (
    <div className="relative">
      <button
        onClick={() => setMenuOpen((m) => !m)}
        className="flex items-center gap-2 pr-1"
      >
        <div
          className={`relative w-9 h-9 rounded-full flex items-center justify-center font-display text-sm ${
            sub
              ? "bg-gradient-to-br from-neon-gold to-neon-pink text-black shadow-glow-gold"
              : "bg-white/10 text-white border border-white/20"
          }`}
        >
          {profile.avatar || initial}
          {sub && (
            <span className="absolute -top-1 -right-1 text-[10px]">👑</span>
          )}
        </div>
      </button>

      <AnimatePresence>
        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-12 z-50 w-56 rounded-2xl bg-bg-card border border-white/15 shadow-2xl overflow-hidden"
            >
              <div className="p-3 border-b border-white/10">
                <div className="font-display text-sm text-white truncate">
                  {profile.display_name || profile.email}
                </div>
                <div className="text-[10px] font-display uppercase tracking-widest text-white/50 mt-0.5">
                  {sub ? "👑 Party Pass" : "Free plan"}
                </div>
              </div>
              <div className="flex flex-col py-1">
                <Link
                  href="/me"
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2 text-sm text-white/80 hover:bg-white/5"
                >
                  My profile & packs
                </Link>
                <Link
                  href="/store"
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2 text-sm text-white/80 hover:bg-white/5"
                >
                  Pack store
                </Link>
                {sub && (
                  <Link
                    href="/create"
                    onClick={() => setMenuOpen(false)}
                    className="px-3 py-2 text-sm text-white/80 hover:bg-white/5"
                  >
                    Create custom pack
                  </Link>
                )}
                <button
                  onClick={async () => {
                    await signOut();
                    setMenuOpen(false);
                  }}
                  className="px-3 py-2 text-sm text-left text-neon-pink hover:bg-white/5"
                >
                  Sign out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
