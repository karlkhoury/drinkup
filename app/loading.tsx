import { Logo } from "@/components/ui/Logo";

export default function Loading() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center gap-6">
      <Logo size="md" />
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-3 h-3 rounded-full bg-neon-pink animate-pulse"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}
