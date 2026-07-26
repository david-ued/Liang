import Image from "next/image";
import Link from "next/link";

import { muxAnimatedUrl, urlFor } from "@/sanity/image";
import type { WorkCard as WorkCardData } from "@/sanity/types";

const GRID_SIZES = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

export function WorkCard({
  work,
  priority = false,
}: {
  work: WorkCardData;
  priority?: boolean;
}) {
  const aspectRatio =
    work.cover?.aspectRatio ?? (work.type === "video" ? 16 / 9 : 4 / 5);

  return (
    <Link href={`/work/${work.slug}`} className="group block">
      <div
        className="relative overflow-hidden bg-neutral-900"
        style={{ aspectRatio }}
      >
        {work.cover?.asset ? (
          <Image
            src={urlFor(work.cover).url()}
            alt={work.title}
            fill
            sizes={GRID_SIZES}
            priority={priority}
            placeholder={work.cover.lqip ? "blur" : "empty"}
            blurDataURL={work.cover.lqip ?? undefined}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : work.playbackId ? (
          // 動態縮圖：固定一種尺寸的 animated.webp，不經 next/image 產生 srcset
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={muxAnimatedUrl(work.playbackId)}
            alt={work.title}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-xs text-neutral-600">
            尚無圖片
          </div>
        )}
      </div>
      <div className="mt-2 flex items-baseline justify-between text-sm">
        <span className="text-neutral-200 transition-opacity group-hover:opacity-70">
          {work.title}
        </span>
        {work.year != null && (
          <span className="text-neutral-500">{work.year}</span>
        )}
      </div>
    </Link>
  );
}
