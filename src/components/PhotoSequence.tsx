"use client";

import Image from "next/image";
import { useRef } from "react";

import { DURATION, EASE, gsap, REVEAL_START, useGSAP } from "@/lib/gsap";
import type { SanityImage } from "@/sanity/types";

const DETAIL_SIZES = "(min-width: 1280px) 1024px, 100vw";

/**
 * 內頁大圖直式排列，逐張以遮罩揭開並帶輕微視差。
 * 首圖不在此元件內——它是 View Transition 的 hero，由頁面直接渲染。
 */
export function PhotoSequence({
  images,
  title,
}: {
  images: SanityImage[];
  title: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = root.current;
      if (!scope) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils
          .toArray<HTMLElement>("[data-figure]", scope)
          .forEach((figure) => {
            const frame = figure.querySelector("[data-frame]");
            const layer = figure.querySelector("[data-parallax]");
            if (!frame || !layer) return;

            gsap.set(frame, { clipPath: "inset(0% 0% 100% 0%)" });
            gsap.to(frame, {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: DURATION.reveal,
              ease: EASE.out,
              scrollTrigger: { trigger: figure, start: REVEAL_START, once: true },
            });

            gsap.fromTo(
              layer,
              { yPercent: -4 },
              {
                yPercent: 4,
                ease: "none",
                scrollTrigger: {
                  trigger: figure,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.5,
                },
              }
            );
          });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        const figures = gsap.utils.toArray<HTMLElement>("[data-figure]", scope);
        gsap.set(figures, { autoAlpha: 0 });
        figures.forEach((figure) =>
          gsap.to(figure, {
            autoAlpha: 1,
            duration: 0.45,
            scrollTrigger: { trigger: figure, start: REVEAL_START, once: true },
          })
        );
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [images] }
  );

  if (images.length === 0) return null;

  return (
    <div ref={root} className="mx-auto flex max-w-5xl flex-col gap-8">
      {images.map((image, index) =>
        image.url ? (
          <figure key={image._key ?? index} data-figure>
            <div
              data-frame
              className="relative overflow-hidden bg-neutral-900"
              style={{ aspectRatio: image.aspectRatio ?? 1.5 }}
            >
              <div data-parallax className="absolute inset-x-0 -inset-y-[6%]">
                <Image
                  src={image.url}
                  alt={image.caption || `${title} ${index + 2}`}
                  fill
                  sizes={DETAIL_SIZES}
                  placeholder={image.lqip ? "blur" : "empty"}
                  blurDataURL={image.lqip ?? undefined}
                  className="object-cover"
                />
              </div>
            </div>
            {image.caption && (
              <figcaption className="mt-2 text-xs text-neutral-500">
                {image.caption}
              </figcaption>
            )}
          </figure>
        ) : null
      )}
    </div>
  );
}
