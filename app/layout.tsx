import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BubbleBackground } from "@/components/ui/BubbleBackground";

export const metadata: Metadata = {
  title: "DrinkUp — The Party Starts Now 🍻",
  description:
    "A single-device drinking game built for groups. Trivia, dares, would-you-rathers, and pure chaos.",
  applicationName: "DrinkUp",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "DrinkUp",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
  openGraph: {
    title: "DrinkUp 🍻",
    description: "The party starts now.",
    type: "website",
  },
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
        <main className="relative z-10">{children}</main>
      </body>
    </html>
  );
}
