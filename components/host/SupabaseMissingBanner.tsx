"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function SupabaseMissingBanner() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4">
      <Card glow="gold" className="max-w-md p-6 text-center flex flex-col gap-4">
        <div className="text-5xl">🛠️</div>
        <h1 className="font-display text-3xl text-white">Connect Supabase</h1>
        <p className="text-white/70 font-body text-sm">
          Multiplayer mode needs a Supabase project.
          <br />
          <br />
          1. Create a project at <span className="text-neon-blue">supabase.com</span>
          <br />
          2. Run <code className="bg-black/40 px-1 rounded">data/seed.sql</code> in the SQL editor
          <br />
          3. Copy <code className="bg-black/40 px-1 rounded">.env.example</code> →{" "}
          <code className="bg-black/40 px-1 rounded">.env.local</code> and paste your URL + anon key
          <br />
          4. Restart <code className="bg-black/40 px-1 rounded">npm run dev</code>
        </p>
        <Link href="/" className="w-full">
          <Button variant="secondary" fullWidth>
            Back home
          </Button>
        </Link>
        <Link href="/play/setup" className="w-full">
          <Button fullWidth>Play single-device instead</Button>
        </Link>
      </Card>
    </div>
  );
}
