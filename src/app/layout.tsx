import "@fontsource/trirong/400.css";
import "@fontsource/trirong/500.css";
import "@fontsource/ibm-plex-sans-thai-looped/400.css";
import "@fontsource/ibm-plex-sans-thai-looped/500.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { defaultLocale, getMessages } from "@/i18n";

const t = getMessages();

export const metadata: Metadata = {
  title: { default: t.meta.title, template: "%s | SIAM TIME" },
  description: t.meta.description,
};

export const viewport: Viewport = { themeColor: "#0b1626" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={defaultLocale} data-scroll-behavior="smooth">
      <body>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
      </body>
    </html>
  );
}
