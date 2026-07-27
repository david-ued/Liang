import { CollectionFilter } from "@/components/CollectionFilter";
import { RevealText } from "@/components/motion/RevealText";
import { WorkGrid } from "@/components/WorkGrid";
import { sanityFetch } from "@/sanity/fetch";
import {
  collectionsQuery,
  siteSettingsQuery,
  workGridQuery,
} from "@/sanity/queries";
import type { Collection, SiteSettings, WorkCard } from "@/sanity/types";

export default async function HomePage() {
  const [works, collections, settings] = await Promise.all([
    sanityFetch<WorkCard[]>({ query: workGridQuery, fallback: [] }),
    sanityFetch<Collection[]>({ query: collectionsQuery, fallback: [] }),
    sanityFetch<SiteSettings | null>({
      query: siteSettingsQuery,
      fallback: null,
    }),
  ]);

  return (
    <div className="pb-8">
      <section className="pt-10 pb-14 lg:pt-20 lg:pb-20">
        <RevealText
          as="h1"
          className="max-w-3xl text-[clamp(2.25rem,6vw,4.25rem)] leading-[0.98] font-medium tracking-tight"
        >
          {settings?.siteTitle || "Portfolio"}
        </RevealText>
        <RevealText
          as="p"
          delay={0.16}
          className="mt-6 max-w-sm text-sm leading-relaxed text-neutral-400"
        >
          攝影與影像作品，共 {works.length} 件。
        </RevealText>
      </section>

      <CollectionFilter collections={collections} />
      <WorkGrid works={works} />
    </div>
  );
}
