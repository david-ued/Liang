"use client";

import { useRef } from "react";

import {
  DURATION,
  EASE,
  gsap,
  REVEAL_START,
  ScrollTrigger,
  useGSAP,
} from "@/lib/gsap";
import type { WorkCard as WorkCardData } from "@/sanity/types";

import { WorkCard } from "./WorkCard";

/** 首屏卡片以純 CSS 進場（見 globals.css），不等 JS，避免拖慢 LCP */
const EAGER_COUNT = 3;

/** 讓每欄起始高度錯開，grid 才不會像規整的圖庫 */
const COLUMN_OFFSET = ["", "lg:mt-24", "lg:mt-12"];

export function WorkGrid({ works }: { works: WorkCardData[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = root.current;
      if (!scope) return;

      const pick = (selector: string) => (card: Element) =>
        card.querySelector(selector);

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const lazyCards = gsap.utils.toArray<HTMLElement>(
          "[data-card]:not([data-eager])",
          scope
        );

        const frames = lazyCards.map(pick("[data-frame]"));
        const metas = lazyCards.map(pick("[data-meta]"));

        // 由 JS 設定初始隱藏狀態：停用 JS 時內容仍完整可見
        gsap.set(frames, { clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set(metas, { autoAlpha: 0, y: 14 });

        // batch：同一列的卡片一起進場並依序 stagger
        ScrollTrigger.batch(lazyCards, {
          start: REVEAL_START,
          once: true,
          onEnter: (batch) => {
            gsap.to(batch.map(pick("[data-frame]")), {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: DURATION.reveal,
              ease: EASE.out,
              stagger: 0.09,
            });
            gsap.to(batch.map(pick("[data-meta]")), {
              autoAlpha: 1,
              y: 0,
              duration: DURATION.meta,
              ease: EASE.soft,
              stagger: 0.09,
              delay: 0.12,
            });
          },
        });

        // 捲動視差：所有卡片（含首屏）
        gsap.utils.toArray<HTMLElement>("[data-card]", scope).forEach((card) => {
          const layer = card.querySelector("[data-parallax]");
          if (!layer) return;
          gsap.fromTo(
            layer,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.5,
              },
            }
          );
        });
      });

      // 降級：只做單純淡入，無位移、無視差
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const lazyCards = gsap.utils.toArray<HTMLElement>(
          "[data-card]:not([data-eager])",
          scope
        );
        gsap.set(lazyCards, { autoAlpha: 0 });
        ScrollTrigger.batch(lazyCards, {
          start: REVEAL_START,
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { autoAlpha: 1, duration: 0.45, stagger: 0.05 }),
        });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [works] }
  );

  if (works.length === 0) {
    return (
      <p className="py-24 text-center text-sm text-neutral-500">
        目前沒有作品。到 /studio 新增第一件作品吧。
      </p>
    );
  }

  return (
    <div
      ref={root}
      className="grid grid-cols-1 gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
    >
      {works.map((work, index) => (
        <div key={work._id} className={COLUMN_OFFSET[index % 3]}>
          <WorkCard
            work={work}
            priority={index < EAGER_COUNT}
            eager={index < EAGER_COUNT}
            eagerDelay={index * 0.08}
          />
        </div>
      ))}
    </div>
  );
}
