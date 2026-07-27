import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ViewTransitionResolver } from "@/components/motion/TransitionLink";
import { sanityFetch } from "@/sanity/fetch";
import { siteSettingsQuery } from "@/sanity/queries";
import type { SiteSettings } from "@/sanity/types";

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await sanityFetch<SiteSettings | null>({
    query: siteSettingsQuery,
    fallback: null,
  });

  return (
    <>
      <SmoothScroll />
      <ViewTransitionResolver />
      <SiteNav siteTitle={settings?.siteTitle || "Portfolio"} />
      <main className="flex-1 px-4 sm:px-6 lg:px-8">{children}</main>
      <SiteFooter settings={settings} />
    </>
  );
}
