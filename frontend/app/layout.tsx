import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { ClickSparks } from "@/components/ClickSparks";
import { FrenchLayer } from "@/components/FrenchLayer";
import { LanguageScope } from "@/components/LanguageScope";
import { LanguageSlider } from "@/components/nav/LanguageSlider";
import { NetworkIndicator } from "@/components/NetworkIndicator";
import { RebuildNotice } from "@/components/RebuildNotice";
import { LsfNotice } from "@/components/LsfNotice";
import { RouteFade } from "@/components/RouteFade";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";
import { SignMark } from "@/components/SignMark";
import { SiteFooter } from "@/components/SiteFooter";
import { DesktopNav, MobileNav } from "@/components/SiteNav";
import { GamificationLayer } from "@/modules/gamification/GamificationLayer";
import { HUD } from "@/modules/gamification/HUD";
import { ProfileSwitcher } from "@/modules/profile/ProfileSwitcher";
import { Providers } from "./providers";
import "./globals.css";
import "./toybox.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "HighFive · learn sign language with your hands",
    template: "%s · HighFive",
  },
  description:
    "Learn sign language with your camera. HighFive watches your hands, shows you what to fix and cheers you on. Made for learners, families and classrooms.",
  applicationName: "HighFive",
  referrer: "strict-origin-when-cross-origin",
  formatDetection: { telephone: false, email: false, address: false },
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbfaf7",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only z-[70] rounded-lg bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          skip to content
        </a>
        <Providers>
          <AmbientBackdrop />
          <div className="flex min-h-dvh flex-col">
            <SiteHeader />
            <LsfNotice />
            <main id="main" className="flex-1">
              <LanguageScope>
                <RouteFade>{children}</RouteFade>
              </LanguageScope>
            </main>
            <SiteFooter />
          </div>
          <GamificationLayer />
          <RebuildNotice />
          <ClickSparks />
          <FrenchLayer />
          <ServiceWorkerRegistration />
        </Providers>
      </body>
    </html>
  );
}

function SiteHeader() {
  return (
    <header className="hf-header sticky top-0 z-30">
      <div className="container-page">
        <div className="hf-dock">
          <Link href="/" className="hf-brand group" aria-label="HighFive home">
            <SignMark size={34} className="hf-brand-mark" />
            <span className="hf-brand-word">
              High<span>Five</span>
            </span>
          </Link>
          <DesktopNav />
          <div className="ml-auto flex items-center gap-1.5 md:gap-2">
            <NetworkIndicator />
            <span className="hidden sm:inline-flex" data-tour="language">
              <LanguageSlider />
            </span>
            <span className="sm:hidden">
              <LanguageSlider compact />
            </span>
            <HUD />
            <div data-tour="profile" className="flex items-center gap-2">
              <ProfileSwitcher />
            </div>
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
}
