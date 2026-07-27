import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MuxVideoPlayer } from "@/components/MuxVideoPlayer";
import { PhotoSequence } from "@/components/PhotoSequence";
import { RevealText } from "@/components/motion/RevealText";
import { WORK_HERO_VT } from "@/components/motion/TransitionLink";
import { sanityFetch } from "@/sanity/fetch";
import { muxPosterUrl, urlFor } from "@/sanity/image";
import { workBySlugQuery, workSlugsQuery } from "@/sanity/queries";
import type { WorkDetail } from "@/sanity/types";

type Props = { params: Promise<{ slug: string }> };

const HERO_SIZES = "(min-width: 1536px) 1280px, 100vw";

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
      : (work.cover?.url ?? undefined);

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
    <header className="mx-auto max-w-5xl pt-12 pb-14">
      <RevealText
        as="h1"
        className="text-[clamp(1.75rem,4vw,3rem)] leading-[1.05] font-medium tracking-tight"
      >
        {work.title}
      </RevealText>

      {(rows.length > 0 || work.description) && (
        <div className="mt-8 flex flex-col gap-6 text-sm text-neutral-400 sm:flex-row sm:justify-between">
          {work.description && (
            <p className="max-w-xl whitespace-pre-line">{work.description}</p>
          )}
          {rows.length > 0 && (
            <dl className="flex shrink-0 flex-col gap-1">
              {rows.map(([label, value]) => (
                <div key={label} className="flex gap-4">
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

  const isVideo = work.type === "video" && work.playbackId;
  // hero 是轉場的共享元素：photo 用第一張圖，video 用播放器
  const heroImage = work.images?.[0] ?? work.cover ?? null;
  const restImages = (work.images ?? []).slice(1);

  return (
    <article className="pb-20">
      <div className="mx-auto max-w-6xl pt-6">
        {isVideo ? (
          <div style={{ viewTransitionName: WORK_HERO_VT }}>
            <MuxVideoPlayer
              playbackId={work.playbackId!}
              aspectRatio={work.videoAspectRatio}
              title={work.title}
            />
          </div>
        ) : heroImage?.url ? (
          <div
            className="relative overflow-hidden bg-neutral-900"
            style={{
              aspectRatio: heroImage.aspectRatio ?? 1.5,
              viewTransitionName: WORK_HERO_VT,
            }}
          >
            <Image
              src={heroImage.url}
              alt={heroImage.caption || work.title}
              fill
              sizes={HERO_SIZES}
              priority
              placeholder={heroImage.lqip ? "blur" : "empty"}
              blurDataURL={heroImage.lqip ?? undefined}
              className="object-cover"
            />
          </div>
        ) : null}
      </div>

      <WorkMeta work={work} />

      {!isVideo && restImages.length > 0 && (
        <PhotoSequence images={restImages} title={work.title} />
      )}

      <nav className="mx-auto mt-16 max-w-5xl text-sm">
        <Link
          href="/"
          className="text-neutral-400 transition-colors hover:text-neutral-100"
        >
          ← 返回作品列表
        </Link>
      </nav>
    </article>
  );
}
