import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <div className="min-h-dvh flex items-center justify-center px-4">
      <Card glow="purple" className="p-6 max-w-md text-center flex flex-col gap-4">
        <Logo size="sm" />
        <div className="text-7xl">🫗</div>
        <h1 className="font-display text-3xl text-gradient">404 · Empty glass</h1>
        <p className="text-white/70">
          Nothing here. Maybe someone already drank it.
        </p>
        <Link href="/" className="w-full">
          <Button fullWidth glow>
            Back to the party
          </Button>
        </Link>
      </Card>
    </div>
  );
}
