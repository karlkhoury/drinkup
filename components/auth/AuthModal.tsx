"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
} from "@/lib/auth";
import { hasSupabase } from "@/lib/supabase";

interface Props {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  onSuccess?: () => void;
}

export function AuthModal({ open, onClose, title, subtitle, onSuccess }: Props) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const submit = async () => {
    setErr(null);
    setInfo(null);
    if (!email.trim() || !password) {
      setErr("Email and password required.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signin") {
        await signInWithEmail(email.trim(), password);
      } else {
        await signUpWithEmail(email.trim(), password, name || undefined);
        setInfo("Check your email to confirm (if required), then sign in.");
      }
      onSuccess?.();
      if (mode === "signin") onClose();
    } catch (e: any) {
      setErr(e.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setErr(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (e: any) {
      setErr(e.message || "Google sign-in failed. Enable Google provider in Supabase.");
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center px-4"
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            className="relative w-full max-w-sm"
          >
            <Card glow="pink" className="p-6 flex flex-col gap-4">
              <div className="text-center">
                <h2 className="font-display text-3xl text-white">
                  {title ?? (mode === "signin" ? "Welcome back" : "Sign up")}
                </h2>
                {subtitle && (
                  <p className="text-white/60 text-sm mt-1">{subtitle}</p>
                )}
              </div>

              {!hasSupabase() && (
                <div className="bg-neon-gold/10 border border-neon-gold/40 rounded-xl p-3 text-xs text-white/80">
                  Supabase not configured. Add env vars to enable auth.
                </div>
              )}

              <Button
                variant="secondary"
                fullWidth
                onClick={google}
                disabled={busy || !hasSupabase()}
              >
                Continue with Google
              </Button>

              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-[10px] font-display uppercase tracking-widest text-white/30">
                  or email
                </span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              <div className="flex flex-col gap-2">
                {mode === "signup" && (
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Display name"
                    className="bg-white/5 border border-white/15 rounded-2xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-neon-pink/60"
                  />
                )}
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@you.com"
                  autoComplete="email"
                  className="bg-white/5 border border-white/15 rounded-2xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-neon-pink/60"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  className="bg-white/5 border border-white/15 rounded-2xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-neon-pink/60"
                />
              </div>

              {err && <p className="text-neon-pink text-sm text-center">{err}</p>}
              {info && <p className="text-neon-green text-sm text-center">{info}</p>}

              <Button
                size="lg"
                glow
                fullWidth
                onClick={submit}
                disabled={busy || !hasSupabase()}
              >
                {busy
                  ? "..."
                  : mode === "signin"
                    ? "Sign in"
                    : "Create account"}
              </Button>

              <div className="flex justify-between text-xs">
                <button
                  onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                  className="text-white/60 hover:text-white underline"
                >
                  {mode === "signin"
                    ? "Need an account? Sign up"
                    : "Have an account? Sign in"}
                </button>
                <button
                  onClick={onClose}
                  className="text-white/40 hover:text-white/70"
                >
                  Maybe later
                </button>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
