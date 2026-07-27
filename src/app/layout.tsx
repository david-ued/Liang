import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { siteUrl } from "@/sanity/env";
import { sanityFetch } from "@/sanity/fetch";
import { urlFor } from "@/sanity/image";
import { siteSettingsQuery } from "@/sanity/queries";
import type { SiteSettings } from "@/sanity/types";

import "./globals.css";

// [TBD] 正式字體待業主確認授權，先用 Google Fonts 佔位
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await sanityFetch<SiteSettings | null>({
    query: siteSettingsQuery,
    fallback: null,
  });
  const title = settings?.siteTitle || "Portfolio"; // [TBD] 網站名稱

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s — ${title}`,
    },
    description: `${title} 攝影／影像作品集`,
    openGraph: {
      siteName: title,
      type: "website",
      ...(settings?.ogImage?.asset
        ? { images: [{ url: urlFor(settings.ogImage).width(1200).url() }] }
        : {}),
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-Hant"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-neutral-950 text-neutral-100">
        {/* 停用 JS 時還原所有等待 GSAP 進場的元素 */}
        <noscript>
          <style>{`.js-reveal{opacity:1}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
