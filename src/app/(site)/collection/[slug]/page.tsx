import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CollectionFilter } from "@/components/CollectionFilter";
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
    <div className="py-8">
      <CollectionFilter collections={collections} activeSlug={slug} />
      {collection.description && (
        <p className="mb-10 max-w-xl text-sm text-neutral-400">
          {collection.description}
        </p>
      )}
      <WorkGrid works={works} />
    </div>
  );
}
