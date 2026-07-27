"use client";

import Image from "next/image";
import { useRef } from "react";

import { TransitionLink } from "@/components/motion/TransitionLink";
import { gsap, useGSAP } from "@/lib/gsap";
import { muxAnimatedUrl } from "@/sanity/image";
import type { WorkCard as WorkCardData } from "@/sanity/types";

const GRID_SIZES = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

/** 游標視差幅度（百分比），刻意很小，只留一點「跟著手走」的重量感 */
const CURSOR_SHIFT = 2.4;

export function WorkCard({
  work,
  priority = false,
  eager = false,
  eagerDelay = 0,
}: {
  work: WorkCardData;
  priority?: boolean;
  /** 首屏卡片：改用 globals.css 的純 CSS 進場，不等 JS */
  eager?: boolean;
  eagerDelay?: number;
}) {
  const root = useRef<HTMLElement>(null);
  const moveX = useRef<((v: number) => void) | null>(null);
  const moveY = useRef<((v: number) => void) | null>(null);

  const aspectRatio =
    work.cover?.aspectRatio ?? (work.type === "video" ? 16 / 9 : 4 / 5);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const media = root.current?.querySelector("[data-img]");
      if (!media) return;

      moveX.current = gsap.quickTo(media, "xPercent", {
        duration: 0.7,
        ease: "power3",
      });
      moveY.current = gsap.quickTo(media, "yPercent", {
        duration: 0.7,
        ease: "power3",
      });
    },
    { scope: root }
  );

  const handleMove = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!moveX.current || !moveY.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    moveX.current(-px * CURSOR_SHIFT);
    moveY.current(-py * CURSOR_SHIFT);
  };

  const handleLeave = () => {
    moveX.current?.(0);
    moveY.current?.(0);
  };

  return (
    <article ref={root} data-card {...(eager ? { "data-eager": "" } : {})}>
      <TransitionLink
        href={`/work/${work.slug}`}
        sharedSelector="[data-frame]"
        className="group block"
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
      >
        <div
          data-frame
          className="relative overflow-hidden bg-neutral-900"
          style={{
            aspectRatio,
            ...(eager ? { animationDelay: `${eagerDelay}s` } : {}),
          }}
        >
            {/* 捲動視差層：比框高一些，位移時不會露出邊緣 */}
            <div data-parallax className="absolute inset-x-0 -inset-y-[8%]">
              {work.cover?.url ? (
                <Image
                  data-img
                  src={work.cover.url}
                  alt={work.title}
                  fill
                  sizes={GRID_SIZES}
                  priority={priority}
                  placeholder={work.cover.lqip ? "blur" : "empty"}
                  blurDataURL={work.cover.lqip ?? undefined}
                  className="scale-[1.06] object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.12]"
                />
              ) : work.playbackId ? (
                // Mux 動態縮圖：固定尺寸，不經 next/image 產生 srcset
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  data-img
                  src={muxAnimatedUrl(work.playbackId)}
                  alt={work.title}
                  loading={priority ? "eager" : "lazy"}
                  decoding="async"
                  className="absolute inset-0 h-full w-full scale-[1.06] object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.12]"
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center text-xs text-neutral-600">
                  尚無圖片
                </div>
              )}
          </div>
        </div>

        <div
          data-meta
          className="mt-3 flex items-baseline justify-between gap-4 text-sm"
          style={eager ? { animationDelay: `${eagerDelay + 0.15}s` } : undefined}
        >
          <span className="relative text-neutral-200">
            {work.title}
            <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-neutral-200 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
          </span>
          <span className="shrink-0 text-neutral-500">
            {work.type === "video" ? "影片" : work.year}
          </span>
        </div>
      </TransitionLink>
    </article>
  );
}
