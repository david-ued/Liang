import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CollectionFilter } from "@/components/CollectionFilter";
import { RevealText } from "@/components/motion/RevealText";
import { WorkGrid } from "@/components/WorkGrid";
import { sanityFetch } from "@/sanity/fetch";
import {
  collectionBySlugQuery,
  collectionSlugsQuery,
  collectionsQuery,
  workGridByCollectionQuery,
} from "@/sanity/queries";
import type { Collection, WorkCard } from "@/sanity/types";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>({
    query: collectionSlugsQuery,
    fallback: [],
  });
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const collection = await sanityFetch<Collection | null>({
    query: collectionBySlugQuery,
    params: { slug },
    fallback: null,
  });
  if (!collection) return {};
  return {
    title: collection.title,
    description: collection.description ?? undefined,
  };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const [collection, works, collections] = await Promise.all([
    sanityFetch<Collection | null>({
      query: collectionBySlugQuery,
      params: { slug },
      fallback: null,
    }),
    sanityFetch<WorkCard[]>({
      query: workGridByCollectionQuery,
      params: { slug },
      fallback: [],
    }),
    sanityFetch<Collection[]>({ query: collectionsQuery, fallback: [] }),
  ]);

  if (!collection) notFound();

  return (
    <div className="pb-8">
      <section className="pt-10 pb-14 lg:pt-20 lg:pb-20">
        <RevealText
          as="h1"
          className="max-w-3xl text-[clamp(2rem,5vw,3.5rem)] leading-[1] font-medium tracking-tight"
        >
          {collection.title}
        </RevealText>
        {collection.description && (
          <RevealText
            as="p"
            delay={0.16}
            className="mt-6 max-w-md text-sm leading-relaxed text-neutral-400"
          >
            {collection.description}
          </RevealText>
        )}
      </section>

      <CollectionFilter collections={collections} activeSlug={slug} />
      <WorkGrid works={works} />
    </div>
  );
}
