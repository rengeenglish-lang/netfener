import type { Metadata } from "next";
import { InstallBanner } from "@/components/pwa/InstallBanner";
import { AppNotifyPrompt } from "@/components/pwa/AppNotifyPrompt";
import { Inter } from "next/font/google";
import "./globals.css";
import "./interface.css";
import { InterfaceSwitcher } from "@/components/theme/InterfaceSwitcher";
import { ToolRailMount } from "@/components/tool-rail/ToolRailMount";
import { interfaceDesign, interfaceDesignScript } from "@/lib/interface-design";
import { Navbar } from "@/components/nav/Navbar";
import { Footer } from "@/components/nav/Footer";
import { ApFooter, ApNavbar } from "@/components/nav/ApChrome";
import { ChromeSwitch } from "@/components/nav/ChromeSwitch";
import { LiveChatWidget } from "@/components/support/LiveChatWidget";
import { WhatsAppButton } from "@/components/support/WhatsAppButton";
import { CookieBanner } from "@/components/consent/CookieBanner";
import { SpinWheelPopup } from "@/components/promo/SpinWheelPopup";
import { getSiteUrl } from "@/server/env";
import { OutsideExamScreen } from "@/components/exam/OutsideExamScreen";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { getChosenApLocale, getChosenLocale, getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

// Inter (variable) with Latin Extended for Turkish characters (ğ, ş, ı, İ).
const bodyFont = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-body", display: "swap" });

/**
 * Applies the saved theme (or the device preference) before the first paint, so dark-mode
 * visitors never see a white flash, and the colour-switcher palette, so a chosen colour never flashes
 * green first. Kept tiny and dependency-free; ThemeToggle and PaletteSwitcher update them later.
 */
const THEME_SCRIPT = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.dataset.theme=t;d.dataset.palette="blue"}catch(e){d.dataset.theme="light";d.dataset.palette="blue"}})()`;


// No logo/banner image exists in the repo yet (public/ is empty), so Open Graph previews are
// text-only for now — still a real improvement over no tags at all, but add an `images` entry
// here once a real graphic exists.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const title = t(locale, "Netfener — IELTS, TOEFL, PTE, YDS ve YÖKDİL Online Dersler", "Netfener — Online IELTS, TOEFL, PTE, YDS and YÖKDİL Courses");
  const description = t(locale, "Kayıtlı ve canlı derslerle IELTS, TOEFL, PTE, YDS ve YÖKDİL sınavlarına hazırlanın.", "Prepare for IELTS, TOEFL, PTE, YDS and YÖKDİL with recorded and live lessons.");
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: title, template: "%s | Netfener" },
    description,
    openGraph: { title, description, type: "website", locale: t(locale, "tr_TR", "en_GB"), siteName: "Netfener" },
    twitter: { card: "summary", title, description },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, chosen, apChosen] = await Promise.all([getLocale(), getChosenLocale(), getChosenApLocale()]);
  return (
    <html lang={locale} className={bodyFont.variable} data-palette="blue" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: interfaceDesignScript(interfaceDesign(process.env.NEXT_PUBLIC_INTERFACE_DEFAULT)) }} />
      </head>
      <body>
        <LocaleProvider locale={locale} chosen={chosen} apChosen={apChosen}>
        <OutsideExamScreen>
          <ChromeSwitch site={<Navbar />} ap={<ApNavbar />} />
          <ChromeSwitch site={<ToolRailMount />} ap={null} />
        </OutsideExamScreen>
        {children}
        <OutsideExamScreen>
          <ChromeSwitch site={<Footer />} ap={<ApFooter />} />
          {/* Appearance settings sit under the footer, out of the way of a visitor's first screen. */}
          <InterfaceSwitcher />
          <LiveChatWidget />
          <WhatsAppButton />
          <SpinWheelPopup />
          <InstallBanner />
          <AppNotifyPrompt />
        </OutsideExamScreen>
        <CookieBanner />
        </LocaleProvider>
      </body>
    </html>
  );
}
