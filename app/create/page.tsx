"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/ui/Logo";
import { UserChip } from "@/components/auth/UserChip";
import { AuthModal } from "@/components/auth/AuthModal";
import { useProfile } from "@/lib/auth";
import { canCreateCustomPacks } from "@/lib/entitlements";
import { getSupabase, hasSupabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

interface CustomPack {
  id: string;
  name: string;
  emoji: string;
  description: string | null;
  is_public: boolean;
  created_at: string;
}

interface CustomQuestion {
  id: string;
  pack_id: string;
  text: string;
  type: string;
  options: any;
  difficulty: string;
  drink_penalty: number;
}

const QUESTION_TYPES = [
  { value: "trivia", label: "Trivia (4 options)" },
  { value: "most_likely", label: "Most Likely To" },
  { value: "dare", label: "Dare" },
  { value: "would_you_rather", label: "Would You Rather" },
];

export default function CreatePackPage() {
  const { profile, loading } = useProfile();
  const pro = canCreateCustomPacks(profile);
  const [authOpen, setAuthOpen] = useState(false);

  const [packs, setPacks] = useState<CustomPack[]>([]);
  const [active, setActive] = useState<CustomPack | null>(null);
  const [questions, setQuestions] = useState<CustomQuestion[]>([]);

  const [newPackName, setNewPackName] = useState("");
  const [newPackEmoji, setNewPackEmoji] = useState("✨");

  // question form
  const [qType, setQType] = useState<"trivia" | "most_likely" | "dare" | "would_you_rather">("most_likely");
  const [qText, setQText] = useState("");
  const [qOptions, setQOptions] = useState<string[]>(["", "", "", ""]);
  const [qCorrect, setQCorrect] = useState(0);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const sb = getSupabase();
      if (!sb || !profile) return;
      const { data } = await sb
        .from("custom_packs")
        .select("*")
        .eq("owner_id", profile.id)
        .order("created_at", { ascending: false });
      setPacks((data as CustomPack[]) || []);
    })();
  }, [profile?.id]);

  useEffect(() => {
    if (!active) {
      setQuestions([]);
      return;
    }
    (async () => {
      const sb = getSupabase();
      if (!sb) return;
      const { data } = await sb
        .from("custom_questions")
        .select("*")
        .eq("pack_id", active.id)
        .order("created_at", { ascending: false });
      setQuestions((data as CustomQuestion[]) || []);
    })();
  }, [active?.id]);

  const createPack = async () => {
    const sb = getSupabase();
    if (!sb || !profile) return;
    if (!newPackName.trim()) return;
    const { data, error } = await sb
      .from("custom_packs")
      .insert({
        owner_id: profile.id,
        name: newPackName.trim(),
        emoji: newPackEmoji,
      })
      .select()
      .single();
    if (error) {
      setMsg(error.message);
      return;
    }
    setPacks([data as CustomPack, ...packs]);
    setActive(data as CustomPack);
    setNewPackName("");
  };

  const saveQuestion = async () => {
    const sb = getSupabase();
    if (!sb || !profile || !active) return;
    if (!qText.trim()) {
      setMsg("Question text is required.");
      return;
    }
    setSaving(true);
    setMsg(null);

    let options: any = null;
    if (qType === "trivia") {
      if (qOptions.some((o) => !o.trim())) {
        setMsg("Trivia needs all 4 options filled.");
        setSaving(false);
        return;
      }
      options = qOptions.map((t, i) => ({ text: t.trim(), is_correct: i === qCorrect }));
    } else if (qType === "would_you_rather") {
      if (!qOptions[0].trim() || !qOptions[1].trim()) {
        setMsg("Fill both A and B.");
        setSaving(false);
        return;
      }
      options = [qOptions[0].trim(), qOptions[1].trim()];
    }

    const { data, error } = await sb
      .from("custom_questions")
      .insert({
        pack_id: active.id,
        owner_id: profile.id,
        text: qText.trim(),
        type: qType,
        options,
        difficulty: "medium",
        drink_penalty: qType === "dare" ? 2 : 1,
      })
      .select()
      .single();
    setSaving(false);
    if (error) {
      setMsg(error.message);
      return;
    }
    setQuestions([data as CustomQuestion, ...questions]);
    setQText("");
    setQOptions(["", "", "", ""]);
    setQCorrect(0);
    setMsg("Saved ✓");
  };

  const deleteQuestion = async (id: string) => {
    const sb = getSupabase();
    if (!sb) return;
    await sb.from("custom_questions").delete().eq("id", id);
    setQuestions((q) => q.filter((x) => x.id !== id));
  };

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-white/60">
        Loading...
      </div>
    );
  }

  if (!hasSupabase()) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-display text-2xl text-white">Supabase required</h1>
        <Link href="/"><Button variant="secondary">Home</Button></Link>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="text-5xl">🔐</div>
        <h1 className="font-display text-2xl text-white">Sign in to create custom packs</h1>
        <Button onClick={() => setAuthOpen(true)}>Sign in</Button>
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    );
  }

  if (!pro) {
    return (
      <div className="min-h-dvh px-4 py-8 flex flex-col items-center gap-6">
        <Logo size="sm" />
        <Card glow="gold" className="p-6 max-w-md text-center flex flex-col gap-4">
          <div className="text-6xl">👑</div>
          <h1 className="font-display text-3xl text-white">Party Pass required</h1>
          <p className="text-white/70">
            Custom packs + sharable decks + unlimited players + no ads.
          </p>
          <Link href="/store">
            <Button variant="gold" size="lg" fullWidth glow>
              Unlock Party Pass — $4.99/mo
            </Button>
          </Link>
          <Link href="/"><Button variant="ghost" fullWidth>Home</Button></Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-dvh px-4 py-6 pb-20">
      <div className="max-w-3xl mx-auto flex items-center justify-between mb-6">
        <Link href="/"><Button variant="ghost" size="sm">← Home</Button></Link>
        <Logo size="sm" />
        <UserChip />
      </div>

      <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-[280px,1fr] gap-4">
        {/* Sidebar: packs */}
        <Card className="p-4 flex flex-col gap-3">
          <h2 className="font-display text-lg text-white">My Packs</h2>
          <div className="flex flex-col gap-2">
            <input
              value={newPackName}
              onChange={(e) => setNewPackName(e.target.value)}
              placeholder="New pack name..."
              className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-neon-pink/60"
            />
            <div className="flex gap-2">
              <input
                value={newPackEmoji}
                onChange={(e) => setNewPackEmoji(e.target.value.slice(0, 2))}
                maxLength={2}
                className="w-12 text-center bg-white/5 border border-white/15 rounded-xl text-lg"
              />
              <Button size="sm" onClick={createPack} disabled={!newPackName.trim()}>
                + Create
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-1 mt-2">
            {packs.length === 0 && (
              <div className="text-xs text-white/30 py-3 text-center">
                No packs yet. Create one above.
              </div>
            )}
            {packs.map((p) => (
              <button
                key={p.id}
                onClick={() => setActive(p)}
                className={cn(
                  "flex items-center gap-2 p-2 rounded-xl border text-left transition-all",
                  active?.id === p.id
                    ? "bg-neon-pink/15 border-neon-pink/60 shadow-glow-pink"
                    : "bg-white/[0.03] border-white/10 hover:bg-white/5"
                )}
              >
                <span className="text-2xl">{p.emoji}</span>
                <span className="font-display text-sm text-white truncate">{p.name}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* Pack editor */}
        <div className="flex flex-col gap-4">
          {active ? (
            <>
              <Card className="p-5">
                <h2 className="font-display text-xl text-white mb-3">
                  {active.emoji} {active.name}
                </h2>
                <div className="flex flex-col gap-3">
                  <select
                    value={qType}
                    onChange={(e) => setQType(e.target.value as any)}
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                  >
                    {QUESTION_TYPES.map((t) => (
                      <option key={t.value} value={t.value} className="bg-bg-card">
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <textarea
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    placeholder="Question / prompt text..."
                    rows={2}
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-neon-pink/60"
                  />
                  {qType === "trivia" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {qOptions.map((o, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <button
                            onClick={() => setQCorrect(i)}
                            className={cn(
                              "w-8 h-8 rounded-lg font-display text-xs flex-shrink-0",
                              qCorrect === i
                                ? "bg-neon-green text-black shadow-glow-green"
                                : "bg-white/10 text-white/60"
                            )}
                            title="Mark as correct answer"
                          >
                            {["A", "B", "C", "D"][i]}
                          </button>
                          <input
                            value={o}
                            onChange={(e) =>
                              setQOptions((prev) => prev.map((p, j) => (j === i ? e.target.value : p)))
                            }
                            placeholder={`Option ${["A","B","C","D"][i]}`}
                            className="flex-1 bg-white/5 border border-white/15 rounded-lg px-2 py-1.5 text-sm text-white"
                          />
                        </div>
                      ))}
                      <p className="text-[10px] text-white/40 col-span-full">
                        Tap the letter to mark it as the correct answer.
                      </p>
                    </div>
                  )}
                  {qType === "would_you_rather" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        value={qOptions[0]}
                        onChange={(e) => setQOptions((prev) => [e.target.value, prev[1], prev[2], prev[3]])}
                        placeholder="Option A"
                        className="bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-white"
                      />
                      <input
                        value={qOptions[1]}
                        onChange={(e) => setQOptions((prev) => [prev[0], e.target.value, prev[2], prev[3]])}
                        placeholder="Option B"
                        className="bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-white"
                      />
                    </div>
                  )}
                  {msg && (
                    <p className={cn("text-sm", msg.includes("✓") ? "text-neon-green" : "text-neon-pink")}>
                      {msg}
                    </p>
                  )}
                  <Button onClick={saveQuestion} disabled={saving || !qText.trim()} glow>
                    {saving ? "Saving..." : "Add Question"}
                  </Button>
                </div>
              </Card>

              <Card className="p-5">
                <h3 className="font-display text-sm text-white mb-2 uppercase tracking-wider">
                  Questions ({questions.length})
                </h3>
                {questions.length === 0 ? (
                  <p className="text-white/40 text-sm">No questions yet. Add the first one above.</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    <AnimatePresence>
                      {questions.map((q) => (
                        <motion.li
                          key={q.id}
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 40 }}
                          className="flex items-start gap-2 bg-white/[0.03] border border-white/10 rounded-xl p-3"
                        >
                          <div className="flex-1">
                            <div className="text-[10px] font-display uppercase tracking-wider text-white/40 mb-0.5">
                              {q.type}
                            </div>
                            <div className="text-sm text-white">{q.text}</div>
                          </div>
                          <button
                            onClick={() => deleteQuestion(q.id)}
                            className="text-white/30 hover:text-neon-pink text-sm"
                          >
                            ✕
                          </button>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
              </Card>
            </>
          ) : (
            <Card className="p-8 text-center">
              <div className="text-5xl mb-3">📦</div>
              <p className="text-white/60">
                Pick or create a pack on the left to start adding questions.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
