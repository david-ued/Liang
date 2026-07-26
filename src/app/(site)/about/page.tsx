import type { Metadata } from "next";
import { PortableText } from "@portabletext/react";

import { sanityFetch } from "@/sanity/fetch";
import { siteSettingsQuery } from "@/sanity/queries";
import type { SiteSettings } from "@/sanity/types";

export const metadata: Metadata = {
  title: "About",
};

export default async function AboutPage() {
  const settings = await sanityFetch<SiteSettings | null>({
    query: siteSettingsQuery,
    fallback: null,
  });

  return (
    <div className="mx-auto max-w-2xl py-16">
      <h1 className="text-2xl font-medium tracking-wide">About</h1>

      <div className="prose-invert mt-8 flex flex-col gap-4 leading-relaxed text-neutral-300">
        {settings?.aboutText ? (
          <PortableText value={settings.aboutText} />
        ) : (
          <p className="text-neutral-500">
            {/* [TBD] 業主 about 文案，先以 placeholder 呈現 */}
            About 文案尚未填寫，請到 /studio 的「網站設定」新增。
          </p>
        )}
      </div>

      <div className="mt-12 flex flex-col gap-2 text-sm">
        {settings?.email && (
          <a
            href={`mailto:${settings.email}`}
            className="w-fit underline underline-offset-4 hover:opacity-70"
          >
            {settings.email}
          </a>
        )}
        {settings?.socialLinks?.map((link) => (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noreferrer noopener"
            className="w-fit text-neutral-400 hover:text-neutral-100"
          >
            {link.platform}
          </a>
        ))}
      </div>
    </div>
  );
}
