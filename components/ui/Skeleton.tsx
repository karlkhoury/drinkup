import { cn } from "@/lib/utils";

interface Props {
  className?: string;
}

export function Skeleton({ className }: Props) {
  return (
    <div
      className={cn(
        "bg-white/5 rounded-xl animate-pulse relative overflow-hidden",
        className
      )}
    >
      <div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
        style={{
          animation: "shimmer 1.6s infinite",
          backgroundSize: "200% 100%",
        }}
      />
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  );
}
