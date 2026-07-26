import Link from "next/link";

import type { Collection } from "@/sanity/types";

export function CollectionFilter({
  collections,
  activeSlug,
}: {
  collections: Collection[];
  activeSlug?: string;
}) {
  if (collections.length === 0) return null;

  const linkClass = (active: boolean) =>
    active
      ? "text-neutral-100 underline underline-offset-4"
      : "text-neutral-500 hover:text-neutral-100";

  return (
    <div className="mb-10 flex flex-wrap gap-x-5 gap-y-2 text-sm">
      <Link href="/" className={linkClass(!activeSlug)}>
        全部
      </Link>
      {collections.map((collection) => (
        <Link
          key={collection._id}
          href={`/collection/${collection.slug}`}
          className={linkClass(collection.slug === activeSlug)}
        >
          {collection.title}
        </Link>
      ))}
    </div>
  );
}
