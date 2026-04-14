"use client";

import { QRCodeSVG } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { SoundManager } from "@/lib/sounds";

interface Props {
  code: string;
}

const OVERRIDE_KEY = "drinkup.host_override";

function isLocalHost(host: string): boolean {
  return (
    host.startsWith("localhost") ||
    host.startsWith("127.0.0.1") ||
    host === "0.0.0.0"
  );
}

export function RoomCode({ code }: Props) {
  const [origin, setOrigin] = useState("");
  const [override, setOverride] = useState<string>("");
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load current origin + any saved override
  useEffect(() => {
    if (typeof window === "undefined") return;
    setOrigin(window.location.origin);
    const saved = window.localStorage.getItem(OVERRIDE_KEY);
    const envOverride = process.env.NEXT_PUBLIC_APP_URL || "";
    setOverride(saved || envOverride || "");
  }, []);

  const activeOrigin = override || origin;
  const joinUrl = useMemo(
    () => (activeOrigin ? `${activeOrigin}/join?code=${code}` : ""),
    [activeOrigin, code]
  );

  const showLocalhostWarning = useMemo(() => {
    if (!origin) return false;
    if (override) return false;
    try {
      return isLocalHost(new URL(activeOrigin).host);
    } catch {
      return false;
    }
  }, [origin, override, activeOrigin]);

  const saveOverride = (v: string) => {
    let url = v.trim();
    if (!url) {
      window.localStorage.removeItem(OVERRIDE_KEY);
      setOverride("");
      setEditing(false);
      return;
    }
    if (!/^https?:\/\//.test(url)) url = `http://${url}`;
    // strip trailing slash
    url = url.replace(/\/+$/, "");
    window.localStorage.setItem(OVERRIDE_KEY, url);
    setOverride(url);
    setEditing(false);
  };

  return (
    <Card glow="pink" className="p-6 flex flex-col items-center gap-4">
      <div className="text-xs font-display uppercase tracking-widest text-white/50">
        Join at · room code
      </div>

      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 14 }}
        className="font-display text-7xl sm:text-8xl text-gradient tracking-widest drop-shadow-[0_0_24px_rgba(255,45,120,0.55)]"
      >
        {code}
      </motion.div>

      {joinUrl && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-3 rounded-2xl shadow-glow-pink"
        >
          <QRCodeSVG
            value={joinUrl}
            size={160}
            bgColor="#ffffff"
            fgColor="#050014"
            level="M"
          />
        </motion.div>
      )}

      {/* show the actual URL being encoded */}
      <div className="text-[11px] font-mono text-white/50 text-center break-all px-2">
        {joinUrl || "..."}
      </div>

      {/* localhost warning */}
      <AnimatePresence>
        {showLocalhostWarning && !editing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="w-full overflow-hidden"
          >
            <div className="bg-neon-gold/10 border border-neon-gold/40 rounded-2xl p-3 text-xs text-white/80 font-body flex flex-col gap-2">
              <div className="flex items-start gap-2">
                <span className="text-base">⚠️</span>
                <div>
                  <div className="font-display uppercase tracking-wider text-neon-gold mb-1">
                    Phones can't reach localhost
                  </div>
                  <div className="text-white/70 leading-snug">
                    Set a host URL phones can see (your laptop's LAN IP or an
                    ngrok URL).
                  </div>
                </div>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="self-start text-neon-gold underline font-display uppercase tracking-wider text-[11px]"
              >
                Set host URL →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* edit input */}
      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="w-full overflow-hidden flex flex-col gap-2"
          >
            <label className="text-[11px] font-display uppercase tracking-wider text-white/60">
              Public host URL (what phones should open)
            </label>
            <input
              defaultValue={override || ""}
              placeholder="http://192.168.1.6:3000"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") saveOverride((e.target as HTMLInputElement).value);
                if (e.key === "Escape") setEditing(false);
              }}
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-neon-pink/60"
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  const inp = document.querySelector<HTMLInputElement>(
                    "input[placeholder^='http://192']"
                  );
                  if (inp) saveOverride(inp.value);
                }}
                className="flex-1 bg-neon-pink text-white text-xs font-display uppercase tracking-wider py-2 rounded-xl shadow-glow-pink"
              >
                Save
              </button>
              {override && (
                <button
                  onClick={() => saveOverride("")}
                  className="bg-white/5 border border-white/15 text-white/70 text-xs font-display uppercase tracking-wider py-2 px-3 rounded-xl"
                >
                  Reset
                </button>
              )}
              <button
                onClick={() => setEditing(false)}
                className="bg-white/5 border border-white/15 text-white/70 text-xs font-display uppercase tracking-wider py-2 px-3 rounded-xl"
              >
                Cancel
              </button>
            </div>
            <div className="text-[10px] text-white/40 font-body leading-relaxed">
              Tip: on Windows run <code className="bg-black/40 px-1 rounded">ipconfig</code>, find
              your Wi-Fi IPv4, and use <code className="bg-black/40 px-1 rounded">http://YOUR-IP:3000</code>.
              For remote phones use <code className="bg-black/40 px-1 rounded">npx ngrok http 3000</code>.
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-4">
        <button
          onClick={() => {
            if (!joinUrl) return;
            if (typeof navigator !== "undefined" && navigator.clipboard) {
              navigator.clipboard.writeText(joinUrl).catch(() => {});
            }
            SoundManager.playTap();
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          }}
          className="text-xs font-body text-white/60 hover:text-white underline"
        >
          {copied ? "Copied ✓" : "Copy invite link"}
        </button>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="text-xs font-body text-white/60 hover:text-white underline"
          >
            {override ? "Change host URL" : "Set host URL"}
          </button>
        )}
      </div>
    </Card>
  );
}
