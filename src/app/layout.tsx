import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fredoka";
import "@fontsource/lilita-one";
import { Floaters } from "@/components/Floaters";
import { MotionRoot } from "@/components/MotionRoot";
import { ServiceWorker } from "@/components/ServiceWorker";
import { InstallTracker } from "@/components/InstallTracker";
import SPLASH_SCREENS from "@/data/splash-screens.json";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Truth or Dare Roulette",
  description: "Spin. Choose. Play. The party game that never runs out of questions.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  applicationName: "Truth or Dare Roulette",
  // iPhone home-screen app: full screen, title under the icon, and a launch screen per device size.
  appleWebApp: { capable: true, title: "Truth or Dare", statusBarStyle: "black-translucent", startupImage: SPLASH_SCREENS },
  formatDetection: { telephone: false },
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
        <MotionRoot>{children}</MotionRoot>
        <ServiceWorker />
        <InstallTracker />
      </body>
    </html>
  );
}
