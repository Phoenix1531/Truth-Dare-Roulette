import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fredoka";
import "@fontsource/lilita-one";
import { Floaters } from "@/components/Floaters";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Truth or Dare Roulette",
  description: "Spin. Choose. Play. The party game that never runs out of questions.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#2a0f63",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Floaters />
        <div className="hills" aria-hidden />
        {children}
      </body>
    </html>
  );
}
