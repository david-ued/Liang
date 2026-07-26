import { CollectionFilter } from "@/components/CollectionFilter";
import { WorkGrid } from "@/components/WorkGrid";
import { sanityFetch } from "@/sanity/fetch";
import { collectionsQuery, workGridQuery } from "@/sanity/queries";
import type { Collection, WorkCard } from "@/sanity/types";

export default async function HomePage() {
  const [works, collections] = await Promise.all([
    sanityFetch<WorkCard[]>({ query: workGridQuery, fallback: [] }),
    sanityFetch<Collection[]>({ query: collectionsQuery, fallback: [] }),
  ]);

  return (
    <div className="py-8">
      <CollectionFilter collections={collections} />
      <WorkGrid works={works} />
    </div>
  );
}
