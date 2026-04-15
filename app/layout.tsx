import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BubbleBackground } from "@/components/ui/BubbleBackground";
import { PageTransition } from "@/components/layout/PageTransition";

const SITE_NAME = "DrinkUp";
const SITE_DESCRIPTION =
  "The neon party drinking game. 270+ questions, multiplayer rooms, pack store. Every phone a controller.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "DrinkUp · The party starts now 🍻",
    template: "%s · DrinkUp",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "drinking game",
    "party game",
    "truth or dare",
    "trivia",
    "would you rather",
    "never have i ever",
    "group game",
    "21+",
    "party app",
  ],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: SITE_NAME,
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
  openGraph: {
    title: "DrinkUp · The party starts now 🍻",
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "DrinkUp · The party starts now 🍻",
    description: SITE_DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#050014",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="relative min-h-dvh">
        <BubbleBackground />
        <main className="relative z-10">
          <PageTransition>{children}</PageTransition>
        </main>
      </body>
    </html>
  );
}
