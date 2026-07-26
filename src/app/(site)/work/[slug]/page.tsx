import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MuxVideoPlayer } from "@/components/MuxVideoPlayer";
import { sanityFetch } from "@/sanity/fetch";
import { muxPosterUrl, urlFor } from "@/sanity/image";
import { workBySlugQuery, workSlugsQuery } from "@/sanity/queries";
import type { WorkDetail } from "@/sanity/types";

type Props = { params: Promise<{ slug: string }> };

const DETAIL_SIZES = "(min-width: 1280px) 1024px, 100vw";

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>({
    query: workSlugsQuery,
    fallback: [],
  });
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const work = await sanityFetch<WorkDetail | null>({
    query: workBySlugQuery,
    params: { slug },
    fallback: null,
  });
  if (!work) return {};

  const ogImage = work.cover?.asset
    ? urlFor(work.cover).width(1200).url()
    : work.playbackId
      ? muxPosterUrl(work.playbackId, 1200)
      : undefined;

  return {
    title: work.title,
    description: work.description ?? undefined,
    openGraph: ogImage ? { images: [{ url: ogImage }] } : undefined,
  };
}

function WorkMeta({ work }: { work: WorkDetail }) {
  const rows: Array<[string, React.ReactNode]> = [];
  if (work.year != null) rows.push(["年份", work.year]);
  if (work.client) rows.push(["客戶", work.client]);
  if (work.collection) {
    rows.push([
      "系列",
      <Link
        key="collection"
        href={`/collection/${work.collection.slug}`}
        className="underline underline-offset-4 hover:opacity-70"
      >
        {work.collection.title}
      </Link>,
    ]);
  }

  return (
    <header className="mx-auto max-w-5xl py-10">
      <h1 className="text-2xl font-medium tracking-wide sm:text-3xl">
        {work.title}
      </h1>
      {(rows.length > 0 || work.description) && (
        <div className="mt-4 flex flex-col gap-4 text-sm text-neutral-400 sm:flex-row sm:justify-between">
          {work.description && (
            <p className="max-w-xl whitespace-pre-line">{work.description}</p>
          )}
          {rows.length > 0 && (
            <dl className="flex shrink-0 flex-col gap-1">
              {rows.map(([label, value]) => (
                <div key={label} className="flex gap-3">
                  <dt className="w-10 text-neutral-600">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </header>
  );
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const work = await sanityFetch<WorkDetail | null>({
    query: workBySlugQuery,
    params: { slug },
    fallback: null,
  });

  if (!work) notFound();

  return (
    <article className="pb-16">
      <WorkMeta work={work} />

      {work.type === "video" && work.playbackId ? (
        <div className="mx-auto max-w-5xl">
          <MuxVideoPlayer
            playbackId={work.playbackId}
            aspectRatio={work.videoAspectRatio}
            title={work.title}
          />
        </div>
      ) : (
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
          {work.images?.map((image, index) =>
            image.asset ? (
              <figure key={image._key ?? index}>
                <Image
                  src={urlFor(image).url()}
                  alt={image.caption || `${work.title} ${index + 1}`}
                  width={1600}
                  height={Math.round(1600 / (image.aspectRatio || 1.5))}
                  sizes={DETAIL_SIZES}
                  priority={index === 0}
                  placeholder={image.lqip ? "blur" : "empty"}
                  blurDataURL={image.lqip ?? undefined}
                  className="h-auto w-full bg-neutral-900"
                />
                {image.caption && (
                  <figcaption className="mt-2 text-xs text-neutral-500">
                    {image.caption}
                  </figcaption>
                )}
              </figure>
            ) : null
          )}
        </div>
      )}

      <nav className="mx-auto mt-14 max-w-5xl text-sm">
        <Link href="/" className="text-neutral-400 hover:text-neutral-100">
          ← 返回作品列表
        </Link>
      </nav>
    </article>
  );
}
